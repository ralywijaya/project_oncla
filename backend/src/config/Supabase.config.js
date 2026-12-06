// const { createClient } = require("@supabase/supabase-js");
// require("dotenv").config();
// const supabaseUrl = process.env.SUPABASE_URL;
// const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// if (!supabaseUrl || !supabaseServiceKey) {
//   throw new Error(
//     "SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di file .env"
//   );
// }

// const supabase = createClient(supabaseUrl, supabaseServiceKey, {
//   auth: {
//     autoRefreshToken: false,
//     persistSession: false,
//   },
// });

// const BUCKET_PUBLIC = process.env.SUPABASE_BUCKET_PUBLIC || "oncla_public_assets";
// const BUCKET_PRIVATE = process.env.SUPABASE_BUCKET_PRIVATE || "oncla_user_files";

// module.exports = {
//   supabase,
//   BUCKET_PUBLIC,
//   BUCKET_PRIVATE,
// };
