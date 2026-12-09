"use client";

import { useRef, useState, useEffect } from "react";
import { Bar, SwitcherWrap, TriggerBtn, Avatar, AvatarLg, InfoBlock, AccountName, AccountEmail, LockBadge, LockIcon, Chevron, Dropdown, DropdownItem, CheckMark, SettingsBtn } from "./AccountSwitcher.styles";

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export type AccountMeta = {
  key: string;
  email: string;
  label: string;
  personal: boolean;
  unlocked: boolean;
};

type Props = {
  accounts: AccountMeta[];
  selected: string;
  onSelect: (key: string) => void;
  onSettings: () => void;
};

export default function AccountSwitcher({
  accounts,
  selected,
  onSelect,
  onSettings,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const current = accounts.find((a) => a.key === selected);

  return (
    <Bar>
      <SwitcherWrap ref={ref}>
        <TriggerBtn onClick={() => setOpen((p) => !p)} $open={open}>
          <Avatar>{current?.label?.[0] ?? "?"}</Avatar>
          <InfoBlock>
            <AccountName>{current?.label ?? "—"}</AccountName>
            <AccountEmail>{current?.email ?? ""}</AccountEmail>
          </InfoBlock>
          {current?.personal && (
            <LockBadge $unlocked={current.unlocked}>
              {current.unlocked ? "🔓" : "🔒"}
            </LockBadge>
          )}
          <Chevron>▾</Chevron>
        </TriggerBtn>

        {open && (
          <Dropdown>
            {accounts.map((acc) => (
              <DropdownItem
                key={acc.key}
                onClick={() => {
                  onSelect(acc.key);
                  setOpen(false);
                }}
                $selected={acc.key === selected}
              >
                <AvatarLg>{acc.label[0]}</AvatarLg>
                <InfoBlock>
                  <AccountName $highlight={acc.key === selected}>
                    {acc.label}
                  </AccountName>
                  <AccountEmail>{acc.email}</AccountEmail>
                </InfoBlock>
                {acc.personal && (
                  <LockIcon $unlocked={acc.unlocked}>
                    {acc.unlocked ? "🔓" : "🔒"}
                  </LockIcon>
                )}
                {acc.key === selected && <CheckMark>✓</CheckMark>}
              </DropdownItem>
            ))}
          </Dropdown>
        )}
      </SwitcherWrap>

      <SettingsBtn onClick={onSettings} title="Email settings">
        ⚙
      </SettingsBtn>
    </Bar>
  );
}
