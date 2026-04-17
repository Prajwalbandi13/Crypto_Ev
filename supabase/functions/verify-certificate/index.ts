import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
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

    const { certData, signature, publicKey } = await req.json();

    if (!certData || !signature || !publicKey) {
      return new Response(
        JSON.stringify({ error: "certData, signature, and publicKey are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { certId } = certData;
    if (!certId) {
      return new Response(
        JSON.stringify({ valid: false, reason: "Certificate ID missing from data" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: storedCert } = await supabase
      .from("certificates")
      .select("cert_id, name, course, year, signature, is_revoked")
      .eq("cert_id", certId)
      .maybeSingle();

    if (!storedCert) {
      return new Response(
        JSON.stringify({ valid: false, reason: "Certificate ID not found in registry" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (storedCert.is_revoked) {
      return new Response(
        JSON.stringify({ valid: false, reason: "This certificate has been revoked" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const publicKeyObj = await crypto.subtle.importKey(
      "spki",
      base64ToArrayBuffer(publicKey),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const certDataString = JSON.stringify(certData);
    const encoder = new TextEncoder();
    const dataBytes = encoder.encode(certDataString);
    const signatureBuffer = base64ToArrayBuffer(signature);

    const isSignatureValid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKeyObj,
      signatureBuffer,
      dataBytes
    );

    if (!isSignatureValid) {
      return new Response(
        JSON.stringify({ valid: false, reason: "Digital signature verification failed — certificate may be tampered" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const dataMatches =
      storedCert.name === certData.name &&
      storedCert.course === certData.course &&
      storedCert.year === certData.year;

    if (!dataMatches) {
      return new Response(
        JSON.stringify({ valid: false, reason: "Certificate data does not match registry records" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        valid: true,
        reason: "Certificate is authentic and unmodified",
        certData: storedCert,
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
