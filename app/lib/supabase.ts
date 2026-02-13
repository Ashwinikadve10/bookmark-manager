import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tvpgfhpvvmotgmocjftg.supabase.co"; // your Supabase URL
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2cGdmaHB2dm1vdGdtb2NqZnRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5MDMzMjYsImV4cCI6MjA4NjQ3OTMyNn0.a6Qr71jiG6hkP1AHvdciFJ2W1Jl02xnagKCYB2i3nn4"; // your anon public key

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

