export const DEFAULT_LANGUAGE = "ar";
export const SUPPORTED_LANGUAGES = ["ar", "en"];

export const messages = {
  // Common / System
  "common.success": {
    en: "Success.",
    ar: "تمت العملية بنجاح",
  },
  "common.welcome": {
    en: "Welcome to the Qadiya API.",
    ar: "مرحبًا بكم في واجهة قضايا البرمجية",
  },
  "common.somethingWentWrong": {
    en: "Something went wrong.",
    ar: "حدث خطأ ما",
  },
  "common.internalServerError": {
    en: "Internal server error.",
    ar: "حدث خطأ داخلي في الخادم",
  },
  "common.invalidJson": {
    en: "Malformed JSON request body.",
    ar: "صيغة بيانات JSON غير صالحة",
  },
  "route.notFound": {
    en: "Route not found: {{path}}",
    ar: "المسار غير موجود: {{path}}",
  },

  // Database
  "db.uniqueConflict": {
    en: "One of the provided values already exists.",
    ar: "إحدى القيم المُدخلة مستخدمة بالفعل",
  },
  "db.recordNotFound": {
    en: "The requested resource was not found.",
    ar: "المورد المطلوب غير موجود",
  },
  "db.invalidReference": {
    en: "Invalid reference provided.",
    ar: "المرجع المُرسل غير صالح",
  },
  "db.valueTooLong": {
    en: "One of the provided values is too long.",
    ar: "إحدى القيم المُدخلة تتجاوز الطول المسموح",
  },
  "db.invalidId": {
    en: "Invalid identifier format.",
    ar: "صيغة المعرّف غير صالحة",
  },

  // Validation (general)
  "validation.failed": {
    en: "Validation failed.",
    ar: "فشل التحقق من صحة البيانات",
  },
  "validation.invalidValue": {
    en: "Invalid value.",
    ar: "القيمة غير صالحة",
  },

  // File Uploads / Multer
  "upload.failed": {
    en: "File upload failed.",
    ar: "تعذر رفع الملف",
  },
  "upload.fileTooLarge": {
    en: "File too large.",
    ar: "حجم الملف أكبر من المسموح",
  },
  "upload.tooManyFiles": {
    en: "Too many files uploaded.",
    ar: "تم رفع عدد ملفات أكبر من المسموح",
  },
  "upload.tooManyFields": {
    en: "Too many form fields provided.",
    ar: "تم إرسال عدد حقول أكبر من المسموح",
  },
  "upload.fieldKeyTooLong": {
    en: "Field name is too long.",
    ar: "اسم الحقل طويل جدًا",
  },
  "upload.fieldValueTooLong": {
    en: "Field value is too long.",
    ar: "قيمة الحقل طويلة جدًا",
  },
  "upload.tooManyParts": {
    en: "Too many parts in multipart request.",
    ar: "عدد أجزاء الطلب أكبر من المسموح",
  },
  "upload.unexpectedField": {
    en: "Unexpected file field.",
    ar: "حقل ملف غير متوقع في الطلب",
  },
  "upload.onlyImages": {
    en: "Only JPG and PNG images are allowed.",
    ar: "يُسمح فقط بصور JPG وPNG",
  },
  "upload.onlyDocuments": {
    en: "Only JPG, PNG, and PDF files are allowed.",
    ar: "يُسمح فقط بملفات JPG وPNG وPDF",
  },

  // Auth & Authorization
  "auth.registered": {
    en: "User registered successfully.",
    ar: "تم تسجيل المستخدم بنجاح",
  },
  "auth.emailConfirmed": {
    en: "Email confirmed successfully.",
    ar: "تم تأكيد البريد الإلكتروني بنجاح",
  },
  "auth.otpResent": {
    en: "OTP resent successfully.",
    ar: "تمت إعادة إرسال رمز التحقق بنجاح",
  },
  "auth.loginSuccess": {
    en: "Login successful.",
    ar: "تم تسجيل الدخول بنجاح",
  },
  "auth.tokenRefreshed": {
    en: "Token refreshed successfully.",
    ar: "تم تحديث رمز الدخول بنجاح",
  },
  "auth.otpSent": {
    en: "OTP sent successfully.",
    ar: "تم إرسال رمز التحقق بنجاح",
  },
  "auth.otpVerified": {
    en: "OTP verified successfully.",
    ar: "تم التحقق من رمز التحقق بنجاح",
  },
  "auth.passwordReset": {
    en: "Password reset successfully.",
    ar: "تمت إعادة تعيين كلمة المرور بنجاح",
  },
  "auth.logoutSuccess": {
    en: "Logout successful.",
    ar: "تم تسجيل الخروج بنجاح",
  },
  "auth.tokenValid": {
    en: "Token is valid.",
    ar: "رمز الدخول صالح",
  },
  "auth.userAlreadyExists": {
    en: "User already exists.",
    ar: "المستخدم موجود بالفعل",
  },
  "auth.userNotFound": {
    en: "User not found.",
    ar: "المستخدم غير موجود",
  },
  "auth.sendVerificationEmailFailed": {
    en: "Failed to send verification email.",
    ar: "تعذر إرسال رسالة التحقق عبر البريد الإلكتروني",
  },
  "auth.sendOtpEmailFailed": {
    en: "Failed to send OTP email.",
    ar: "تعذر إرسال رمز التحقق عبر البريد الإلكتروني",
  },
  "auth.otpNotFound": {
    en: "No OTP found for this user. Please request a new one.",
    ar: "لم يتم العثور على رمز تحقق لهذا المستخدم. يُرجى طلب رمز جديد.",
  },
  "auth.invalidOtp": {
    en: "Invalid OTP.",
    ar: "رمز التحقق غير صحيح",
  },
  "auth.otpExpired": {
    en: "OTP has expired.",
    ar: "انتهت صلاحية رمز التحقق",
  },
  "auth.emailAlreadyVerified": {
    en: "Email is already verified.",
    ar: "تم تأكيد البريد الإلكتروني بالفعل",
  },
  "auth.invalidCredentials": {
    en: "Invalid email or password.",
    ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  },
  "auth.emailNotVerified": {
    en: "Email is not verified.",
    ar: "لم يتم تأكيد البريد الإلكتروني",
  },
  "auth.invalidRefreshToken": {
    en: "Invalid or expired refresh token.",
    ar: "رمز التحديث غير صالح أو منتهي الصلاحية",
  },
  "auth.invalidAccessToken": {
    en: "Invalid or expired access token.",
    ar: "رمز الدخول غير صالح أو منتهي الصلاحية",
  },
  "auth.invalidToken": {
    en: "Invalid or expired token.",
    ar: "الرمز غير صالح أو منتهي الصلاحية",
  },
  "auth.passwordsDoNotMatch": {
    en: "Passwords do not match.",
    ar: "كلمتا المرور غير متطابقتين",
  },
  "auth.alreadyLoggedOut": {
    en: "User is already logged out.",
    ar: "تم تسجيل خروج المستخدم بالفعل",
  },
  "auth.authenticationRequired": {
    en: "Authentication required.",
    ar: "المصادقة مطلوبة",
  },
  "auth.accessDenied": {
    en: "Access denied.",
    ar: "تم رفض الوصول",
  },
  "auth.adminAccessRequired": {
    en: "Admin profile access required.",
    ar: "يتطلب صلاحية حساب مسؤول",
  },

  // Auth Validation
  "auth.validation.nameMinParts": {
    en: "Name must contain at least three parts.",
    ar: "يجب أن يتكون الاسم من ثلاثة أجزاء على الأقل",
  },
  "auth.validation.emailRequired": {
    en: "Email is required.",
    ar: "البريد الإلكتروني مطلوب",
  },
  "auth.validation.invalidEmail": {
    en: "Invalid email format.",
    ar: "صيغة البريد الإلكتروني غير صحيحة",
  },
  "auth.validation.invalidEgyptianPhone": {
    en: "Invalid Egyptian phone number.",
    ar: "رقم الهاتف المصري غير صحيح",
  },
  "auth.validation.passwordRequired": {
    en: "Password is required.",
    ar: "كلمة المرور مطلوبة",
  },
  "auth.validation.passwordMinLength": {
    en: "Password must contain at least 8 characters.",
    ar: "يجب ألا تقل كلمة المرور عن 8 أحرف",
  },
  "auth.validation.passwordComplexity": {
    en: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
    ar: "يجب أن تحتوي كلمة المرور على حرف كبير وحرف صغير ورقم ورمز خاص على الأقل",
  },
  "auth.validation.roleInvalid": {
    en: "Role must be lawyer or client.",
    ar: "يجب أن يكون نوع المستخدم محاميًا أو عميلًا",
  },
  "auth.validation.privacyPolicyRequired": {
    en: "You must accept the privacy policy.",
    ar: "يجب الموافقة على سياسة الخصوصية",
  },
  "auth.validation.otpLength": {
    en: "OTP must be 6 digits.",
    ar: "يجب أن يتكون رمز التحقق من 6 أرقام",
  },
  "auth.validation.otpNumeric": {
    en: "OTP must be numeric.",
    ar: "يجب أن يتكون رمز التحقق من أرقام",
  },

  // Change Email
  "auth.changeEmail.otpSent": {
    en: "Verification code sent to your new email address.",
    ar: "تم إرسال رمز التحقق إلى بريدك الإلكتروني الجديد",
  },
  "auth.changeEmail.success": {
    en: "Email changed successfully. Please log in again.",
    ar: "تم تغيير البريد الإلكتروني بنجاح. يُرجى تسجيل الدخول مرة أخرى",
  },
  "auth.changeEmail.invalidCurrentPassword": {
    en: "Current password is incorrect.",
    ar: "كلمة المرور الحالية غير صحيحة",
  },
  "auth.changeEmail.currentPasswordRequired": {
    en: "Current password is required.",
    ar: "كلمة المرور الحالية مطلوبة",
  },
  "auth.changeEmail.sameAsCurrent": {
    en: "New email must be different from your current email.",
    ar: "يجب أن يكون البريد الإلكتروني الجديد مختلفًا عن بريدك الحالي",
  },
  "auth.changeEmail.emailInUse": {
    en: "This email address is already in use.",
    ar: "البريد الإلكتروني مستخدم بالفعل",
  },
  "auth.changeEmail.noPendingRequest": {
    en: "No pending email change request found. Please start a new request.",
    ar: "لا يوجد طلب معلق لتغيير البريد الإلكتروني. يُرجى تقديم طلب جديد",
  },
  "auth.changeEmail.emailMismatch": {
    en: "The provided email does not match your pending email change request.",
    ar: "البريد الإلكتروني المُرسل لا يطابق طلب تغيير البريد الإلكتروني المعلق",
  },
  "auth.changeEmail.otpExpired": {
    en: "Email change verification code has expired. Please request a new one.",
    ar: "انتهت صلاحية رمز التحقق لتغيير البريد الإلكتروني. يُرجى طلب رمز جديد",
  },
  "auth.changeEmail.invalidOtp": {
    en: "Invalid verification code.",
    ar: "رمز التحقق غير صحيح",
  },
  "auth.changeEmail.tooManyAttempts": {
    en: "Too many invalid attempts. Please start a new email change request.",
    ar: "تم تجاوز الحد الأقصى للمحاولات غير الصحيحة. يُرجى تقديم طلب جديد لتغيير البريد الإلكتروني",
  },
  "auth.changeEmail.requestNoLongerValid": {
    en: "This email change request is no longer valid. Please request a new code.",
    ar: "طلب تغيير البريد الإلكتروني لم يعد صالحًا. يُرجى طلب رمز جديد",
  },

  // Profile
  "profile.retrieved": {
    en: "Profile retrieved successfully.",
    ar: "تم جلب بيانات الملف الشخصي بنجاح",
  },
  "profile.updated": {
    en: "Profile updated successfully.",
    ar: "تم تحديث الملف الشخصي بنجاح",
  },
  "profile.notFound": {
    en: "User not found.",
    ar: "المستخدم غير موجود",
  },
  "profile.emptyUpdate": {
    en: "No profile fields provided.",
    ar: "لم يتم إرسال أي بيانات لتحديث الملف الشخصي",
  },
  "profile.noValidFields": {
    en: "No valid profile fields provided.",
    ar: "لم يتم إرسال بيانات صالحة لتحديث الملف الشخصي",
  },
  "profile.unsupportedFields": {
    en: "Unsupported profile fields.",
    ar: "توجد حقول غير مسموح بتعديلها من خلال هذا المسار",
  },
  "profile.mobileInUse": {
    en: "This mobile number is already in use.",
    ar: "رقم الهاتف مستخدم بالفعل",
  },

  // Profile Validation
  "profile.validation.nameString": {
    en: "Name must be a string.",
    ar: "يجب أن يكون الاسم نصًا",
  },
  "profile.validation.nameEmpty": {
    en: "Name cannot be empty.",
    ar: "لا يمكن أن يكون الاسم فارغًا",
  },
  "profile.validation.nameMax": {
    en: "Name must not exceed 100 characters.",
    ar: "يجب ألا يتجاوز الاسم 100 حرف",
  },
  "profile.validation.mobileString": {
    en: "Mobile must be a string.",
    ar: "يجب أن يكون رقم الهاتف نصًا",
  },
  "profile.validation.mobileEmpty": {
    en: "Mobile cannot be empty.",
    ar: "لا يمكن أن يكون رقم الهاتف فارغًا",
  },
  "profile.validation.mobileMax": {
    en: "Mobile must not exceed 20 characters.",
    ar: "يجب ألا يتجاوز رقم الهاتف 20 حرفًا",
  },
  "profile.validation.imageString": {
    en: "Image must be a string.",
    ar: "يجب أن تكون قيمة الصورة نصًا",
  },
  "profile.validation.imageMax": {
    en: "Image URL must not exceed 2048 characters.",
    ar: "يجب ألا يتجاوز رابط الصورة 2048 حرفًا",
  },
  "profile.validation.locationString": {
    en: "Location must be a string.",
    ar: "يجب أن يكون الموقع نصًا",
  },
  "profile.validation.locationMax": {
    en: "Location must not exceed 255 characters.",
    ar: "يجب ألا يتجاوز الموقع 255 حرفًا",
  },

  // Lawyer Verification
  "verification.submitted": {
    en: "Lawyer verification request submitted successfully.",
    ar: "تم إرسال طلب توثيق المحامي بنجاح",
  },
  "verification.resubmitted": {
    en: "Lawyer verification request resubmitted successfully.",
    ar: "تمت إعادة إرسال طلب توثيق المحامي بنجاح",
  },
  "verification.statusRetrieved": {
    en: "Lawyer verification status retrieved successfully.",
    ar: "تم جلب حالة توثيق المحامي بنجاح",
  },
  "verification.listRetrieved": {
    en: "Lawyer verification requests retrieved successfully.",
    ar: "تم جلب طلبات توثيق المحامين بنجاح",
  },
  "verification.retrieved": {
    en: "Lawyer verification request retrieved successfully.",
    ar: "تم جلب طلب توثيق المحامي بنجاح",
  },
  "verification.reviewed": {
    en: "Lawyer verification request reviewed successfully.",
    ar: "تمت مراجعة طلب توثيق المحامي بنجاح",
  },
  "verification.notFound": {
    en: "Lawyer verification request not found.",
    ar: "لم يتم العثور على طلب توثيق المحامي",
  },
  "verification.alreadyVerified": {
    en: "Lawyer is already verified.",
    ar: "المحامي موثّق بالفعل",
  },
  "verification.alreadyPending": {
    en: "Verification request is already pending review.",
    ar: "يوجد طلب توثيق قيد المراجعة بالفعل",
  },
  "verification.onlyPendingReviewable": {
    en: "Only pending verification requests can be reviewed.",
    ar: "يمكن مراجعة طلبات التوثيق التي حالتها قيد المراجعة فقط",
  },
  "verification.lawyerProfileMissing": {
    en: "Lawyer profile is missing. Please contact support.",
    ar: "ملف المحامي غير موجود. يُرجى التواصل مع الدعم",
  },
  "verification.fileRequired.lawyerCard": {
    en: "Exactly one lawyerCard file is required.",
    ar: "يجب إرفاق ملف واحد فقط لكارنيه المحامي",
  },
  "verification.fileRequired.identityProof": {
    en: "Exactly one identityProof file is required.",
    ar: "يجب إرفاق ملف واحد فقط لإثبات الهوية",
  },
  "verification.fileRequired.professionalImage": {
    en: "Exactly one professionalImage file is required.",
    ar: "يجب إرفاق صورة مهنية واحدة فقط",
  },
  "verification.uploadFailed.lawyerCard": {
    en: "Failed to upload lawyerCard.",
    ar: "تعذر رفع ملف كارنيه المحامي",
  },
  "verification.uploadFailed.identityProof": {
    en: "Failed to upload identityProof.",
    ar: "تعذر رفع ملف إثبات الهوية",
  },
  "verification.uploadFailed.professionalImage": {
    en: "Failed to upload professionalImage.",
    ar: "تعذر رفع الصورة المهنية",
  },

  // Lawyer Verification Validation
  "verification.validation.specializationsRequired": {
    en: "Specializations are required.",
    ar: "التخصصات مطلوبة",
  },
  "verification.validation.specializationsArray": {
    en: "Provide at least one specialization as a JSON array.",
    ar: "يُرجى إرسال تخصص واحد على الأقل في صورة مصفوفة JSON",
  },
  "verification.validation.specializationsMin": {
    en: "At least one specialization is required.",
    ar: "يجب اختيار تخصص واحد على الأقل",
  },
  "verification.validation.specializationsMax": {
    en: "A maximum of 20 specializations is allowed.",
    ar: "يُسمح باختيار 20 تخصصًا كحد أقصى",
  },
  "verification.validation.specializationItem": {
    en: "Each specialization must be a non-empty string of at most 100 characters.",
    ar: "يجب أن يكون كل تخصص نصًا غير فارغ ولا يتجاوز 100 حرف",
  },
  "verification.validation.specializationInvalid": {
    en: "Invalid specialization value.",
    ar: "إحدى قيم التخصصات غير صالحة",
  },
  "verification.validation.specializationsDuplicate": {
    en: "Duplicate specializations are not allowed.",
    ar: "لا يُسمح بتكرار التخصصات",
  },
  "verification.validation.yearsOfExperienceRange": {
    en: "Years of experience must be an integer between 0 and 80.",
    ar: "يجب أن تكون سنوات الخبرة عددًا صحيحًا من 0 إلى 80",
  },
  "verification.validation.invalidId": {
    en: "Invalid verification ID.",
    ar: "معرّف طلب التوثيق غير صالح",
  },
  "verification.validation.reviewStatus": {
    en: "Status must be APPROVED or REJECTED.",
    ar: "يجب أن تكون الحالة APPROVED أو REJECTED",
  },
  "verification.validation.filterStatus": {
    en: "Status must be PENDING, APPROVED, or REJECTED.",
    ar: "يجب أن تكون الحالة PENDING أو APPROVED أو REJECTED",
  },
  "verification.validation.rejectionReasonString": {
    en: "Rejection reason must be a string.",
    ar: "يجب أن يكون سبب الرفض نصًا",
  },
  "verification.validation.correctionNoteString": {
    en: "Correction note must be a string.",
    ar: "يجب أن تكون ملاحظة التصحيح نصًا",
  },
  "verification.validation.pagePositive": {
    en: "Page must be a positive integer.",
    ar: "يجب أن يكون رقم الصفحة عددًا صحيحًا موجبًا",
  },
  "verification.validation.limitRange": {
    en: "Limit must be between 1 and 50.",
    ar: "يجب أن يكون الحد بين 1 و50",
  },
};

export const normalizeLanguage = (language) => {
  if (typeof language !== "string") {
    return DEFAULT_LANGUAGE;
  }

  const normalized = language.trim().toLowerCase();
  if (normalized.startsWith("en")) return "en";
  if (normalized.startsWith("ar")) return "ar";
  return DEFAULT_LANGUAGE;
};

export const getLanguage = (acceptLanguage = "") => {
  if (typeof acceptLanguage !== "string" || acceptLanguage.trim() === "") {
    return DEFAULT_LANGUAGE;
  }

  const preferences = acceptLanguage
    .split(",")
    .map((preference, index) => {
      const [tag, ...parameters] = preference.trim().split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().toLowerCase().startsWith("q="),
      );
      const rawQuality = qualityParameter
        ? Number(qualityParameter.trim().slice(2))
        : 1;
      const quality =
        Number.isFinite(rawQuality) && rawQuality >= 0 && rawQuality <= 1
          ? rawQuality
          : 0;

      return { tag: tag.trim().toLowerCase(), quality, index };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort(
      (left, right) => right.quality - left.quality || left.index - right.index,
    );

  const preferredLanguage = preferences.find(({ tag }) =>
    /^(ar|en)(-|$)/.test(tag),
  );

  if (!preferredLanguage) {
    return DEFAULT_LANGUAGE;
  }

  return preferredLanguage.tag.startsWith("en") ? "en" : "ar";
};

const interpolate = (template, params = null) => {
  if (!params || typeof params !== "object") {
    return template;
  }

  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.hasOwn(params, key) && params[key] !== undefined && params[key] !== null
      ? String(params[key])
      : match,
  );
};

export const translateMessage = (
  key,
  language = DEFAULT_LANGUAGE,
  params = null,
  fallbackKey = null,
) => {
  const lang = normalizeLanguage(language);

  if (typeof key !== "string" || key.length === 0) {
    return fallbackKey ? translateMessage(fallbackKey, lang) : "";
  }

  if (Object.hasOwn(messages, key)) {
    const entry = messages[key];
    const template = entry?.[lang];

    if (typeof template === "string" && template.length > 0) {
      return interpolate(template, params);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.warn(`[i18n] Missing translation for key "${key}" (${lang})`);
  }

  if (fallbackKey && Object.hasOwn(messages, fallbackKey)) {
    const fallbackTemplate = messages[fallbackKey]?.[lang];
    if (typeof fallbackTemplate === "string" && fallbackTemplate.length > 0) {
      return interpolate(fallbackTemplate, params);
    }
  }

  return key;
};

export const translateValidationErrors = (errors, language = DEFAULT_LANGUAGE) => {
  if (!Array.isArray(errors)) {
    return errors ?? null;
  }

  return errors.map((error) => {
    if (!error || typeof error !== "object") {
      return {
        field: "request",
        message: translateMessage("validation.invalidValue", language),
      };
    }

    const field = error.field || error.path || "request";
    const rawMessage = error.message || "validation.invalidValue";

    return {
      field,
      message: translateMessage(
        rawMessage,
        language,
        error.params || null,
        "validation.invalidValue",
      ),
    };
  });
};

export const findMissingTranslations = () => {
  const issues = [];

  for (const [key, entry] of Object.entries(messages)) {
    if (!entry || typeof entry !== "object") {
      issues.push({ key, language: "all", reason: "entry is not an object" });
      continue;
    }

    for (const lang of SUPPORTED_LANGUAGES) {
      if (typeof entry[lang] !== "string" || entry[lang].trim().length === 0) {
        issues.push({ key, language: lang, reason: "missing or empty string" });
      }
    }
  }

  return issues;
};

export const languageMiddleware = (req, res, next) => {
  const language = getLanguage(req.get("Accept-Language"));

  res.locals.language = language;
  res.locals.translate = (key, params = null, fallbackKey = null) =>
    translateMessage(key, language, params, fallbackKey);
  res.set("Content-Language", language);
  res.vary("Accept-Language");

  next();
};
