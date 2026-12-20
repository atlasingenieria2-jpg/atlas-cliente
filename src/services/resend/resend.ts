import "server-only";
import { Resend } from "resend";
import { env } from "@/data/env/server";

// null without a key (allowed outside Vercel Production): sendEmail then returns an error
export const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
