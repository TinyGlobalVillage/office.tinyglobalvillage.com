// DomainDnsControlModal's styles — moved out of DomainDnsControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Msg = styled.p<{ $err?: boolean }>`
  margin: 0 0 10px;
  font-size: 12.5px;
  color: ${({ $err }) => ($err ? "#ff9a9a" : "rgba(255,255,255,0.7)")};
`;

export const Row = styled.div<{ $drift: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 10px;
  border: 1px solid ${({ $drift }) => ($drift ? "rgba(255,154,154,0.45)" : "rgba(255,255,255,0.12)")};
  background: ${({ $drift }) => ($drift ? "rgba(255,80,80,0.07)" : "rgba(255,255,255,0.03)")};
`;

export const RowTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const Fqdn = styled.span`
  font-weight: 700;
  font-size: 13px;
  color: #e6ffff;
`;

export const Pill = styled.span<{ $drift: boolean }>`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 2px 8px;
  border-radius: 999px;
  color: ${({ $drift }) => ($drift ? "#ffb4b4" : "#9ff0c4")};
  background: ${({ $drift }) => ($drift ? "rgba(255,80,80,0.16)" : "rgba(80,255,160,0.12)")};
`;

export const Reason = styled.span`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
`;

export const Ns = styled.div`
  display: flex;
  gap: 8px;
  font-size: 11.5px;
`;

export const NsLabel = styled.span`
  min-width: 74px;
  color: rgba(255, 255, 255, 0.42);
`;

export const NsVal = styled.span`
  color: rgba(255, 255, 255, 0.78);
  word-break: break-all;
`;

export const Fix = styled.button`
  align-self: flex-start;
  margin-top: 6px;
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 206, 109, 0.6);
  background: rgba(255, 206, 109, 0.14);
  color: #ffce6d;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

export const Refresh = styled.button`
  margin-top: 4px;
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  font-size: 11px;
  cursor: pointer;
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
