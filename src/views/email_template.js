const mailLayout = (title, content) => {
  return `
  <!DOCTYPE html>
  <html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>

  <body style="
    margin:0;
    padding:0;
    background-color:#F7F5EF;
    font-family:Arial,Tahoma,sans-serif;
  ">

    <div style="
      max-width:600px;
      margin:35px auto;
      background:#FFFFFF;
      border-radius:14px;
      overflow:hidden;
      border:1px solid #E5D8B5;
    ">

      <!-- Header -->
      <div style="
        background:#172D50;
        padding:30px 20px;
        text-align:center;
        border-bottom:4px solid #D6B76C;
      ">

        <img
          src="../assets/logo.png"
          alt="Qadiya "
          width="110"
          style="display:block;margin:0 auto 15px;"
        />

        <h1 style="
          color:#FFFFFF;
          margin:0;
          font-size:26px;
          letter-spacing:2px;
        ">
          QADIYA
        </h1>

        <p style="
          color:#D6B76C;
          margin:8px 0 0;
          font-size:14px;
        ">
          Your Trusted Legal Assistant
        </p>

      </div>

      <!-- Content -->
      <div style="
        padding:35px 25px;
        color:#172D50;
        text-align:center;
      ">

        <h2 style="
          color:#172D50;
          font-size:23px;
          margin-top:0;
        ">
          ${title}
        </h2>

        ${content}

      </div>

      <!-- Footer -->
      <div style="
        background:#F7F5EF;
        text-align:center;
        padding:22px;
        border-top:1px solid #E5D8B5;
      ">

        <p style="
          color:#172D50;
          font-size:15px;
          font-weight:bold;
          margin:0 0 8px;
        ">
          Qadiya - قضية
        </p>

        <p style="
          color:#8B8B8B;
          font-size:12px;
          margin:0;
        ">
          Your Legal Journey, Simplified.
        </p>

        <p style="
          color:#B49A5A;
          font-size:11px;
          margin:12px 0 0;
        ">
          © ${new Date().getFullYear()} Qadiya. All Rights Reserved.
        </p>

      </div>

    </div>

  </body>
  </html>
  `;
};

export const verifyEmailTemplate = (name, otp) => {
  return mailLayout(
    "تأكيد البريد الإلكتروني",

    `
      <h3 style="color:#172D50;font-size:19px;">
        أهلاً ${name} 
      </h3>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.9;
      ">
        مرحباً بك في منصة قضية Qadiya.
        <br/>
        يسعدنا انضمامك إلينا!
      </p>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.8;
      ">
        لإكمال عملية التسجيل وتأكيد بريدك الإلكتروني،
        يرجى استخدام كود التحقق التالي:
      </p>

      <div style="
        background:#F7F5EF;
        border:2px solid #D6B76C;
        border-radius:10px;
        padding:20px;
        margin:25px 0;
      ">

        <p style="
          color:#172D50;
          font-size:13px;
          margin:0 0 12px;
        ">
          Your Verification Code
        </p>

        <div style="
          color:#172D50;
          font-size:34px;
          font-weight:bold;
          letter-spacing:9px;
          direction:ltr;
        ">
          ${otp}
        </div>

      </div>

    `,
  );
};

export const resetPasswordTemplate = (name, otp) => {
  return mailLayout(
    "Reset Your Password",

    `
      <h2>Hello ${name} </h2>

      <p>
        We received a request to reset the password for your
        <strong>Qadiya</strong> account.
      </p>

      <p>
        Use the following OTP to reset your password:
      </p>

      <div class="otp">
        ${otp}
      </div>

      <p>
        This code will expire in
        <strong>10 minutes</strong>.
      </p>

      <p>
        If you didn't request a password reset, you can safely
        ignore this email. Your password will remain unchanged.
      </p>

      <p>
        Thank you for using <strong>Qadiya</strong>.
      </p>
    `,
  );
};
