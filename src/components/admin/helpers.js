export const inputClass =
  "h-[38px] rounded-[5px] border border-[#E6E6E6] px-3 text-[14px] outline-none focus:border-[#23A6F0]";

export const errorMessage = (error, fallback = "Something went wrong.") =>
  error?.response?.data?.message || fallback;
