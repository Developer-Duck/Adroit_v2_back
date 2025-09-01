import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";

const app = express();

// ✅ JSON 파싱
app.use(express.json());

// ✅ CORS: 프론트(Netlify) 도메인만 허용
app.use(cors({
  origin: process.env.FRONTEND_URL, // Netlify 도메인
  credentials: true,
}));

// ✅ Nodemailer 설정 (환경변수 사용)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER, // Gmail 주소
    pass: process.env.GMAIL_PASS, // 앱 비밀번호
  },
});

// ✅ 메일 전송 API
app.post("/send-mail", async (req, res) => {
  const { company, name, email, phone, service, message } = req.body;

  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER, // 본인 메일
      replyTo: email, // 사용자 메일
      subject: `[상담신청] ${company} - ${name}`,
      text: `
회사명: ${company}
담당자명: ${name}
이메일: ${email}
연락처: ${phone}
관심 서비스: ${service}
문의 내용:
${message}
      `,
    });

    res.json({ success: true, message: "메일 전송 성공!" });
  } catch (error) {
    console.error("메일 전송 에러:", error);
    res.status(500).json({ success: false, message: "메일 전송 실패" });
  }
});

// ✅ 포트 설정 (Cloudtype 환경변수 사용)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
