
export const API_ENDPOINTS = {
  HELLO: "/hello/",

  AUTH: {
    STUDENT_REGISTER: "/auth/register/student/",
    BRAND_REGISTER: "/auth/register/brand/",
    LOGIN: "/auth/login/",
    REFRESH: "/auth/refresh/",
    LOGOUT: "/auth/logout/",
    VERIFY_OTP: "/auth/verify-otp/",
    RESEND_OTP: "/auth/resend-otp/",
    FORGOT_PASSWORD: "/auth/forgot-password/",
    RESET_PASSWORD: "/auth/reset-password/",
  },


  STUDENT: {
  PROFILE: "/student/profile/",

  UNIVERSITIES: "/student/universities/",
  DEPARTMENTS: (universityId) =>
    `/student/universities/${universityId}/departments/`,

  VERIFICATION: "/student/verification/",

  EDUCATION: "/student/education/",

  INTERESTS: "/student/interests/",
  SKILLS_INTERESTS: "/student/skills-interests/",

  PORTFOLIO: "/student/portfolio/",

  SOCIAL_PROFILES: "/student/social-profiles/",

  PROFILE_MEDIA: "/student/profile-media/",
},
};
