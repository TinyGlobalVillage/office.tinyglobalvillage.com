// MemberBillingModal's styles — moved out of MemberBillingModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "@/app/theme";

export const Search = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
`;
export const SearchInput = styled.input`
  width: 100%;
  padding: 9px 12px;
  border-radius: 9px;
  font-size: 13px;
  color: #fff;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.7);
  }
`;
export const Results = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9px;
  padding: 4px;
`;
export const Result = styled.button`
  display: flex;
  flex-direction: column;
  gap: 1px;
  text-align: left;
  padding: 7px 9px;
  border: none;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.82);
  strong {
    font-size: 13px;
    color: #fff;
  }
  span {
    font-size: 11.5px;
    color: rgba(255, 255, 255, 0.45);
  }
  &:hover {
    background: rgba(${rgb.gold}, 0.14);
  }
`;
export const Who = styled.div`
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.55);
  strong {
    font-size: 14px;
    color: #fff;
  }
`;
export const Change = styled.button`
  font-size: 11px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 7px;
  cursor: pointer;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: transparent;
`;
export const Hint = styled.div`
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.45);
  margin-top: 10px;
`;
