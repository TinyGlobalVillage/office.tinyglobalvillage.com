// The ONE address every automated staff notice goes to. The rule and the settings live in the shared helper
// (tgv.com sends its own server notices through the same one); Office's callers keep importing from here.
export {
  STAFF_NOTICE_DEFAULT,
  staffNoticeEmail,
  staffNoticeFrom,
  staffNoticeRecipients,
} from "@tgv/module-component-library/helpers/staffNotice";
