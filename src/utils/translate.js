const arabicMessages = {
  Success: "تمت العملية بنجاح",
  "Something went wrong": "حدث خطأ ما",
  "Internal Server Error": "خطأ داخلي في الخادم",
  "Validation failed": "فشل التحقق من صحة البيانات",
  "Welcome to the Qadiya API": "مرحبًا بكم في واجهة قضايا البرمجية",
  "User registered successfully": "تم تسجيل المستخدم بنجاح",
  "Email confirmed successfully": "تم تأكيد البريد الإلكتروني بنجاح",
  "OTP resent successfully": "تمت إعادة إرسال رمز التحقق بنجاح",
  "Login successful": "تم تسجيل الدخول بنجاح",
  "Token refreshed successfully": "تم تحديث رمز الدخول بنجاح",
  "OTP sent successfully": "تم إرسال رمز التحقق بنجاح",
  "OTP verified successfully": "تم التحقق من رمز التحقق بنجاح",
  "Password reset successfully": "تمت إعادة تعيين كلمة المرور بنجاح",
  "Logout successful": "تم تسجيل الخروج بنجاح",
  "Token is valid.": "رمز الدخول صالح",
  "User already exists": "المستخدم موجود بالفعل",
  "Lawyer card image is required": "صورة كارنيه المحامي مطلوبة",
  "Failed to send verification email":
    "تعذر إرسال رسالة التحقق عبر البريد الإلكتروني",
  "User not found": "المستخدم غير موجود",
  "No OTP found for this user. Please request a new one.":
    "لم يتم العثور على رمز تحقق لهذا المستخدم. يُرجى طلب رمز جديد.",
  "Invalid OTP": "رمز التحقق غير صحيح",
  "OTP has expired": "انتهت صلاحية رمز التحقق",
  "Email is already verified": "تم تأكيد البريد الإلكتروني بالفعل",
  "invalid email or password": "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  "Email is not verified": "لم يتم تأكيد البريد الإلكتروني",
  "Invalid or expired refresh token.": "رمز التحديث غير صالح أو منتهي الصلاحية",
  "Failed to send OTP email": "تعذر إرسال رمز التحقق عبر البريد الإلكتروني",
  "Passwords do not match": "كلمتا المرور غير متطابقتين",
  "User is already logged out": "تم تسجيل خروج المستخدم بالفعل",
  "Invalid or expired access token.": "رمز الدخول غير صالح أو منتهي الصلاحية",
  "Access denied.": "تم رفض الوصول",
  "Authentication required.": "المصادقة مطلوبة",
  "Invalid or expired token.": "الرمز غير صالح أو منتهي الصلاحية",
  "Name must be at least 3 characters": "يجب ألا يقل الاسم عن 3 أحرف",
  "Name must contain at least three parts":
    "يجب أن يتكون الاسم من ثلاثة أجزاء على الأقل",
  "Invalid email format": "صيغة البريد الإلكتروني غير صحيحة",
  "Invalid Egyptian phone number": "رقم الهاتف المصري غير صحيح",
  "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character":
    "يجب أن تحتوي كلمة المرور على حرف كبير وحرف صغير ورقم ورمز خاص على الأقل",
  "Password must contain at least 8 characters":
    "يجب ألا تقل كلمة المرور عن 8 أحرف",
  "Role must be lawyer or client": "يجب أن يكون نوع المستخدم محاميًا أو عميلًا",
  "Privacy policy must be boolean":
    "يجب أن تكون الموافقة على سياسة الخصوصية قيمة منطقية",
  "You must accept the privacy policy": "يجب الموافقة على سياسة الخصوصية",
  "OTP must be 6 digits": "يجب أن يتكون رمز التحقق من 6 أرقام",
  "OTP must be numeric": "يجب أن يتكون رمز التحقق من أرقام",
  "email is required": "البريد الإلكتروني مطلوب",
  "Password is required": "كلمة المرور مطلوبة",
  "Only JPG and PNG images are allowed": "يُسمح فقط بصور JPG وPNG",
  "File too large": "حجم الملف أكبر من المسموح",
  "Unexpected field": "حقل غير متوقع في الطلب",
};

const genericArabicError = "حدث خطأ غير متوقع";

const getLanguage = (acceptLanguage = "") => {
  const preferences = acceptLanguage
    .split(",")
    .map((preference, index) => {
      const [tag, ...parameters] = preference.trim().split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      const quality = qualityParameter
        ? Number(qualityParameter.trim().slice(2))
        : 1;

      return { tag: tag.toLowerCase(), quality, index };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort(
      (left, right) => right.quality - left.quality || left.index - right.index,
    );

  const preferredLanguage = preferences.find(({ tag }) =>
    /^(ar|en)(-|$)/.test(tag),
  );

  return preferredLanguage?.tag.startsWith("en") ? "en" : "ar";
};

export const languageMiddleware = (req, res, next) => {
  const language = getLanguage(req.get("Accept-Language"));

  res.locals.language = language;
  res.locals.translate = (message) => translateMessage(message, language);
  res.set("Content-Language", language);
  res.vary("Accept-Language");

  next();
};

export const translateMessage = (
  message,
  language = "ar",
  fallback = message,
) => {
  if (language === "en" || typeof message !== "string") {
    return message;
  }

  if (arabicMessages[message]) {
    return arabicMessages[message];
  }

  if (message.startsWith("Route not found: ")) {
    return `المسار غير موجود: ${message.slice("Route not found: ".length)}`;
  }

  if (message.endsWith(" is not configured")) {
    return `إعداد ${message.slice(0, -" is not configured".length)} غير موجود`;
  }

  return fallback;
};

export const translateErrorDetails = (details, language = "ar") => {
  if (Array.isArray(details)) {
    return details.map((detail) => translateErrorDetails(detail, language));
  }

  if (!details || typeof details !== "object") {
    return details;
  }

  return Object.fromEntries(
    Object.entries(details).map(([key, value]) => [
      key,
      key === "msg"
        ? translateMessage(value, language, "قيمة غير صالحة")
        : translateErrorDetails(value, language),
    ]),
  );
};

export { genericArabicError };
