import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://gkonihpgubkydbaqhael.supabase.co";
const SUPABASE_KEY = "sb_publishable_wHcLRq7ZIIE4WVMQlEjN9A_7rOUCYHH";

console.log("SUPABASE URL:", SUPABASE_URL);
export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);