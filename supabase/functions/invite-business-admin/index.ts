
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return response({ error: "Method not allowed." }, 405);
  }

  let createdBusinessId: string | null = null;
  let invitedUserId: string | null = null;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const appUrl = Deno.env.get("APP_URL");

    if (!supabaseUrl || !anonKey || !serviceRoleKey || !appUrl) {
      return response({ error: "Server configuration is incomplete." }, 500);
    }

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return response({ error: "Authentication required." }, 401);
    }

    const token = authorization.slice(7);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: { Authorization: authorization },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: userData, error: userError } =
      await userClient.auth.getUser(token);

    if (userError || !userData.user) {
      return response({ error: "Invalid or expired session." }, 401);
    }

    const callerId = userData.user.id;

    const {
      username,
      email,
      business_id,
      business_name,
      business_slug,
    } = await req.json();

    const cleanUsername = String(username ?? "").trim();
    const cleanEmail = String(email ?? "").trim().toLowerCase();

    if (
      cleanUsername.length < 2 ||
      cleanUsername.length > 60 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return response({ error: "Invalid username or email address." }, 400);
    }

    const { data: isOwner, error: ownerError } =
      await userClient.rpc("is_current_user_business_owner");

    if (ownerError) {
      return response({ error: "Could not verify administrator permissions." }, 403);
    }

    let targetBusinessId: string;

    if (isOwner === true) {
      const cleanBusinessName = String(business_name ?? "").trim();
      const cleanBusinessSlug = String(business_slug ?? "").trim();

      if (
        !cleanBusinessName ||
        cleanBusinessName.length > 120 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanBusinessSlug)
      ) {
        return response({ error: "Invalid business name or slug." }, 400);
      }

      const { data: business, error: businessError } =
        await adminClient
          .from("travel_businesses")
          .insert({
            name: cleanBusinessName,
            slug: cleanBusinessSlug,
          })
          .select("id")
          .single();

      if (businessError || !business) {
        console.error("Business creation failed:", businessError?.message);
        return response({ error: "Could not register this business." }, 400);
      }

      createdBusinessId = business.id;
      targetBusinessId = business.id;
    } else {
      if (typeof business_id !== "string") {
        return response({ error: "Business ID is required." }, 400);
      }

      const { data: isAdmin, error: adminError } =
        await userClient.rpc("is_current_user_business_admin", {
          p_business_id: business_id,
        });

      if (adminError || isAdmin !== true) {
        return response({ error: "You cannot manage this business." }, 403);
      }

      targetBusinessId = business_id;
    }

    const { data: targetBusiness, error: targetError } =
      await adminClient
        .from("travel_businesses")
        .select("id, is_active")
        .eq("id", targetBusinessId)
        .maybeSingle();

    if (targetError || !targetBusiness || !targetBusiness.is_active) {
      throw new Error("The selected business is unavailable.");
    }

    const { data: invitation, error: invitationError } =
      await adminClient.auth.admin.inviteUserByEmail(cleanEmail, {
        redirectTo: `${appUrl.replace(/\/$/, "")}/owner`,
        data: {
          username: cleanUsername,
          business_id: targetBusinessId,
        },
      });

    if (invitationError || !invitation.user) {
      console.error("Invitation failed:", invitationError?.message);
      throw new Error(
        invitationError?.message ?? "Could not send administrator invitation."
      );
    }

    invitedUserId = invitation.user.id;

    const { error: membershipError } = await adminClient.rpc(
      "create_business_admin_membership",
      {
        p_user_id: invitedUserId,
        p_business_id: targetBusinessId,
        p_username: cleanUsername,
        p_created_by: callerId,
      }
    );

    if (membershipError) {
      console.error("Membership creation failed:", membershipError.message);
      throw new Error("Could not create administrator membership.");
    }

    return response({
      success: true,
      business_id: targetBusinessId,
      username: cleanUsername,
      email: cleanEmail,
    });
  } catch (error) {
    console.error("Invitation function failed:", error);

    if (invitedUserId) {
      const { error: deleteUserError } =
        await createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
          { auth: { persistSession: false } }
        ).auth.admin.deleteUser(invitedUserId);

      if (deleteUserError) {
        console.error("Invitation rollback failed:", deleteUserError.message);
      }
    }

    if (createdBusinessId) {
      const { error: deleteBusinessError } =
        await createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
          { auth: { persistSession: false } }
        )
          .from("travel_businesses")
          .delete()
          .eq("id", createdBusinessId);

      if (deleteBusinessError) {
        console.error("Business rollback failed:", deleteBusinessError.message);
      }
    }

    return response(
      { error: error instanceof Error ? error.message : "Invitation failed." },
      400
    );
  }
});
