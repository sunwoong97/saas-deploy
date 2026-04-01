import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

// 1. 수동으로 .env 파싱 (스크립트 실행 시 로드)
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, "utf-8");
  envConfig.split("\n").forEach((line) => {
    const [key, ...values] = line.split("=");
    if (key && values.length > 0) {
      process.env[key.trim()] = values.join("=").trim().replace(/['"]/g, "");
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ 오류: .env 파일에 NEXT_PUBLIC_SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 가 없습니다.");
  console.error(".env 파일에 SUPABASE_SERVICE_ROLE_KEY 를 추가해 주세요.");
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function seedTestUser() {
  const email = "test@editorial.com";
  const password = "password123!";
  
  console.log(`[Seed] 이메일 인증이 완료된 테스트 유저 생성을 시도합니다: ${email}...`);
  
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // 이메일 인증 확인 상태로 덮어쓰기 (Rate Limit 우회)
    user_metadata: {
      display_name: "테스트 유저(슈퍼어드민)",
    },
  });

  if (error) {
    // 이미 존재하는 유저일 경우
    if (error.status === 422 && error.message.includes("already registered")) {
        console.log("✅ 이미 테스트 유저 계정이 존재합니다. 바로 로그인하실 수 있습니다.");
        process.exit(0);
    }
    console.error("❌ 유저 생성 실패:", error.message);
    process.exit(1);
  }

  console.log("✅ 성공적으로 테스트 유저가 생성되었습니다!");
  console.log(`👉 이메일: ${email}`);
  console.log(`👉 비밀번호: ${password}`);
  console.log("이제 회원가입/이메일 검증 단계를 건너뛰고 바로 위 계정으로 로그인하실 수 있습니다.");
}

seedTestUser();
