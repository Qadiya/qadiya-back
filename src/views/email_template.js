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
          مساعدك القانوني الموثوق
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
          قضية - Qadiya
        </p>

        <p style="
          color:#8B8B8B;
          font-size:12px;
          margin:0;
        ">
          رحلتك القانونية أصبحت أسهل.
        </p>

        <p style="
          color:#B49A5A;
          font-size:11px;
          margin:12px 0 0;
        ">
          © ${new Date().getFullYear()} قضية. جميع الحقوق محفوظة.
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
        يرجى استخدام رمز التحقق التالي:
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
          رمز تأكيد البريد الإلكتروني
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

      <p style="
        color:#777;
        font-size:13px;
        line-height:1.8;
      ">
        يرجى عدم مشاركة هذا الرمز مع أي شخص آخر.
      </p>
    `,
  );
};


// Reset Password
export const resetPasswordTemplate = (name, otp) => {
  return mailLayout(
    "إعادة تعيين كلمة المرور",

    `
      <h3 style="
        color:#172D50;
        font-size:19px;
      ">
        أهلاً ${name}
      </h3>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.9;
      ">
        تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك
        على منصة <strong>قضية Qadiya</strong>.
      </p>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.8;
      ">
        لإعادة تعيين كلمة المرور، يرجى استخدام رمز التحقق التالي:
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
          رمز إعادة تعيين كلمة المرور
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

      <p style="
        color:#555;
        font-size:14px;
        line-height:1.8;
      ">
        تنتهي صلاحية هذا الرمز خلال
        <strong>10 دقائق</strong>.
      </p>

      <p style="
        color:#777;
        font-size:13px;
        line-height:1.8;
      ">
        إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة
        بأمان، وستظل كلمة المرور الحالية كما هي.
      </p>

      <p style="
        color:#555;
        font-size:14px;
      ">
        شكراً لاستخدامك منصة <strong>قضية Qadiya</strong>.
      </p>
    `,
  );
};

// Change Email OTP
export const changeEmailTemplate = (name, otp) => {
  return mailLayout(
    "تأكيد تغيير البريد الإلكتروني",

    `
      <h3 style="color:#172D50;font-size:19px;">
        أهلاً ${name}
      </h3>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.9;
      ">
        تلقينا طلباً لتغيير البريد الإلكتروني المرتبط بحسابك
        على منصة <strong>قضية Qadiya</strong> إلى هذا العنوان.
      </p>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.8;
      ">
        لتأكيد ملكية هذا البريد الإلكتروني وإتمام التغيير،
        يرجى استخدام رمز التحقق التالي:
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
          رمز تأكيد تغيير البريد الإلكتروني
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

      <p style="
        color:#555;
        font-size:14px;
        line-height:1.8;
      ">
        تنتهي صلاحية هذا الرمز خلال
        <strong>10 دقائق</strong>.
      </p>

      <p style="
        color:#777;
        font-size:13px;
        line-height:1.8;
      ">
        إذا لم تطلب تغيير بريدك الإلكتروني، يمكنك تجاهل هذه الرسالة
        بأمان ولن يتم إجراء أي تعديل على حسابك.
      </p>
    `,
  );
};

// Security Notification sent to old email after change completes
export const emailChangedNotificationTemplate = (name) => {
  return mailLayout(
    "تنبيه أمني: تم تغيير البريد الإلكتروني",

    `
      <h3 style="color:#172D50;font-size:19px;">
        أهلاً ${name}
      </h3>

      <p style="
        color:#555;
        font-size:15px;
        line-height:1.9;
      ">
        نُعلمك بأنه قد تم تغيير البريد الإلكتروني المرتبط بحسابك
        على منصة <strong>قضية Qadiya</strong> بنجاح.
      </p>

      <p style="
        color:#777;
        font-size:13px;
        line-height:1.8;
      ">
        إذا كنت أنت من أجرى هذا التغيير، فلا حاجة لاتخاذ أي إجراء آخر.
        <br/>
        أما إذا لم تقم بهذا التغيير، فيُرجى التواصل مع فريق الدعم فوراً
        لحماية حسابك.
      </p>

      <p style="
        color:#555;
        font-size:14px;
      ">
        شكراً لاستخدامك منصة <strong>قضية Qadiya</strong>.
      </p>
    `,
  );
};