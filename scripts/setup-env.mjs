// .env.local dosyasını rastgele anahtar ve parola ile oluşturur. Var olan dosyaya dokunmaz.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

if (existsSync(".env.local")) {
  console.log(".env.local zaten var, değiştirilmedi.");
} else {
  writeFileSync(
    ".env.local",
    [
      `AUTH_SECRET=${randomBytes(32).toString("hex")}`,
      "ADMIN_USERNAME=yonetici",
      `ADMIN_PASSWORD=${randomBytes(9).toString("base64url")}`,
      "",
    ].join("\n"),
  );
  console.log(".env.local oluşturuldu. Panel giriş bilgileri bu dosyada.");
}
