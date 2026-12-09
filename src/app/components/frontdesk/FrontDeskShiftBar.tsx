"use client";

/**
 * FrontDeskShiftBar — persistent across all Front Desk drawer tabs.
 *
 * Sits between the drawer's TabBar and the active tab's content. Shows the
 * current on-shift user and (for execs) admin actions: Tools, Shift, DIDs,
 * Saved Calls.
 *
 * Was previously embedded inside PhoneTab; lifted here so settings/shift
 * controls are reachable from every tab (Phone, SMS, Contacts, Alerts).
 *
 * Cross-tab sync: when admin saves something via one of the modals, this
 * component dispatches a `frontdesk-data-changed` window event so the
 * individual tabs (PhoneTab in particular) can refresh their local state.
 */

import { useCallback, useEffect, useState } from "react";
import { colors } from "../../theme";
import type { ShiftAssignment } from "@/lib/frontdesk/types";
import ShiftWorkerModal from "./ShiftWorkerModal";
import DidManagerModal from "./DidManagerModal";
import SystemToolsModal from "./SystemToolsModal";
import Tooltip from "../ui/Tooltip";
import { EditIcon, SettingsIcon } from "../icons";
import { Bar, Label, Name, AdminRow, AdminBtn } from "./FrontDeskShiftBar.styles";

const EXEC_USERNAMES = new Set(["admin", "marmar"]);

type ModalKind = "tools" | "shift" | "dids" | "saved" | null;

export const FRONTDESK_DATA_CHANGED_EVENT = "frontdesk-data-changed";

export default function FrontDeskShiftBar() {
  const [shift, setShift] = useState<ShiftAssignment | null>(null);
  const [me, setMe] = useState<{ username: string } | null>(null);
  const [modal, setModal] = useState<ModalKind>(null);

  const isExec = me ? EXEC_USERNAMES.has(me.username) : false;

  const refresh = useCallback(async () => {
    try {
      const [shiftRes, meRes] = await Promise.all([
        fetch("/api/frontdesk/shift"),
        fetch("/api/users/me"),
      ]);
      if (shiftRes.ok) setShift((await shiftRes.json()).shift ?? null);
      if (meRes.ok) {
        const j = await meRes.json();
        setMe({ username: j.username });
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(refresh, 15_000);
    const handler = () => void refresh();
    window.addEventListener(FRONTDESK_DATA_CHANGED_EVENT, handler);
    return () => {
      clearInterval(id);
      window.removeEventListener(FRONTDESK_DATA_CHANGED_EVENT, handler);
    };
  }, [refresh]);

  const broadcast = useCallback(() => {
    window.dispatchEvent(new CustomEvent(FRONTDESK_DATA_CHANGED_EVENT));
  }, []);

  return (
    <>
      <Bar>
        <div>
          <Label>On shift</Label>
          <Name>{shift?.username ?? "— (ring all online)"}</Name>
        </div>
        {isExec && (
          <AdminRow>
            <Tooltip accent={colors.gold} label="System tools">
              <AdminBtn type="button" onClick={() => setModal("tools")}>
              <SettingsIcon size={10} /> Tools
              </AdminBtn>
            </Tooltip>
            <Tooltip accent={colors.gold} label="Assign today's shift worker">
              <AdminBtn type="button" onClick={() => setModal("shift")}>
                <EditIcon size={10} /> Shift
              </AdminBtn>
            </Tooltip>
            <Tooltip accent={colors.gold} label="Manage phone lines (DIDs)">
              <AdminBtn type="button" onClick={() => setModal("dids")}>
                <EditIcon size={10} /> DIDs
              </AdminBtn>
            </Tooltip>
          </AdminRow>
        )}
      </Bar>

      {modal === "tools" && (
        <SystemToolsModal
          onClose={() => { setModal(null); broadcast(); }}
          onShiftSaved={(s) => { setShift(s); broadcast(); }}
          onDidsChanged={broadcast}
        />
      )}
      {modal === "shift" && (
        <ShiftWorkerModal
          onClose={() => setModal(null)}
          onSaved={(s) => { setShift(s); broadcast(); }}
        />
      )}
      {modal === "dids" && (
        <DidManagerModal
          onClose={() => { setModal(null); broadcast(); }}
        />
      )}
    </>
  );
}
