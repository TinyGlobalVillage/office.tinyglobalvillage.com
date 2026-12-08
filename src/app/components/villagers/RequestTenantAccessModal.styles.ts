// RequestTenantAccessModal's styles — moved out of RequestTenantAccessModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Backdrop = styled.div`position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:1000;`;
export const Panel = styled.div`width:min(480px,94vw);max-height:88vh;overflow:auto;background:#16161c;border:1px solid #2a2a33;border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:12px;color:#eee;`;
export const H = styled.div`font-weight:700;font-size:16px;`;
export const Muted = styled.div`font-size:12px;opacity:.7;`;
export const Field = styled.div`display:flex;flex-direction:column;gap:6px;`;
export const Lbl = styled.div`font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.55;`;
export const Select = styled.select`font-size:14px;padding:9px 11px;border-radius:9px;background:#0e0e12;color:inherit;border:1px solid #2a2a33;`;
export const Input = styled.input`font-size:14px;padding:9px 11px;border-radius:9px;background:#0e0e12;color:inherit;border:1px solid #2a2a33;`;
export const Check = styled.label`display:flex;gap:8px;align-items:center;font-size:13px;`;
export const Money = styled.span`color:#fbbf24;font-size:11px;`;
export const Row = styled.div`display:flex;gap:8px;justify-content:flex-end;`;
export const Btn = styled.button<{ $primary?: boolean }>`
  font-size:13px;padding:8px 14px;border-radius:9px;cursor:pointer;border:1px solid #2a2a33;
  background:${(p) => (p.$primary ? "#3b82f6" : "transparent")};color:${(p) => (p.$primary ? "#fff" : "inherit")};
  &:disabled{opacity:.5;cursor:default;}
`;
export const Err = styled.div`font-size:12px;color:#f87171;`;
export const Ok = styled.div`font-size:12px;color:#7cffb9;`;
export const Outgoing = styled.div`display:flex;flex-direction:column;gap:8px;border-top:1px solid #2a2a33;padding-top:12px;`;
export const OutRow = styled.div`display:flex;flex-direction:column;gap:6px;font-size:13px;`;
export const Status = styled.span`opacity:.7;`;
export const CodeRow = styled.div`display:flex;gap:8px;align-items:center;`;
export const Code = styled.input`font-size:14px;padding:6px 10px;border-radius:8px;background:#0e0e12;color:inherit;border:1px solid #2a2a33;width:110px;letter-spacing:3px;`;
