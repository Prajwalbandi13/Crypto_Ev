import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function getOrCreateSystemKeys(supabase: ReturnType<typeof createClient>) {
  const { data: existing } = await supabase
    .from("system_keys")
    .select("public_key, private_key")
    .limit(1)
    .maybeSingle();

  if (existing) return existing;

  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"]
  );

  const publicKeyBuffer = await crypto.subtle.exportKey("spki", keyPair.publicKey);
  const privateKeyBuffer = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

  const publicKeyBase64 = arrayBufferToBase64(publicKeyBuffer);
  const privateKeyBase64 = arrayBufferToBase64(privateKeyBuffer);

  const { data: inserted, error } = await supabase
    .from("system_keys")
    .insert({ public_key: publicKeyBase64, private_key: privateKeyBase64 })
    .select("public_key, private_key")
    .single();

  if (error) throw new Error("Failed to store system keys: " + error.message);
  return inserted;
}

function generateCertId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "SFX-";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { name, course, year } = await req.json();

    if (!name || !course || !year) {
      return new Response(
        JSON.stringify({ error: "Name, course, and year are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const keys = await getOrCreateSystemKeys(supabase);
    const certId = generateCertId();

    const certData = { name, course, year, certId };
    const certDataString = JSON.stringify(certData);

    const privateKeyObj = await crypto.subtle.importKey(
      "pkcs8",
      base64ToArrayBuffer(keys.private_key),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const encoder = new TextEncoder();
    const dataBytes = encoder.encode(certDataString);
    const signatureBuffer = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKeyObj, dataBytes);
    const signature = arrayBufferToBase64(signatureBuffer);

    const { error: insertError } = await supabase
      .from("certificates")
      .insert({ cert_id: certId, name, course, year, signature });

    if (insertError) throw new Error("Failed to store certificate: " + insertError.message);

    return new Response(
      JSON.stringify({
        certData,
        signature,
        publicKey: keys.public_key,
        issuedAt: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
