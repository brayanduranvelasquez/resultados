import dayjs from "dayjs";

export const formatDate = (dateString: string, format: string = "DD/MM/YYYY") => {
  return dayjs(dateString).format(format);
};
