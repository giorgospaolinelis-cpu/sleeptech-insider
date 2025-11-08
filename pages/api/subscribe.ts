import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const emailRaw = typeof req.body === "string" ? req.body : req.body?.email;
  const email = (emailRaw ?? "").toString().trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  const { error } = await supabase.from("subscribers").insert({ email });

  if (error && error.code !== "23505") {
    return res.status(500).json({ error: "Failed to subscribe." });
  }

  return res.status(200).json({ success: true });
}

