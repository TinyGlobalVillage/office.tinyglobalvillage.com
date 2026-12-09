"use client";

import useIncomingCall, { type RingChannel } from "./useIncomingCall";
import { Host, Card, HeadRow, AvatarDot, HeadText, Caller, Context, ActionRow, ActionBtn } from "./IncomingCallToast.styles";

export type IncomingCallToastProps = {
  onJoinActive?: (channel: RingChannel) => void;
  onJoinObserver?: (channel: RingChannel) => void;
};

function channelLabel(c: RingChannel): string {
  if (c.type === "dm") return `DM · ${c.name}`;
  if (c.type === "group") return `GROUP · ${c.name}`;
  return `SESSION · ${c.name}`;
}

export default function IncomingCallToast({ onJoinActive, onJoinObserver }: IncomingCallToastProps) {
  const { ring, reject, acceptSwitch, acceptNotify } = useIncomingCall({
    onJoinActive,
    onJoinObserver,
  });

  if (!ring) return null;

  return (
    <Host>
      <Card role="dialog" aria-live="assertive" aria-label={`Incoming call from ${ring.from.name}`}>
        <HeadRow>
          <AvatarDot $src={ring.from.avatar ?? null} />
          <HeadText>
            <Caller>{ring.from.name}</Caller>
            <Context>{channelLabel(ring.channel)}</Context>
          </HeadText>
        </HeadRow>
        <ActionRow>
          <ActionBtn $variant="reject" onClick={reject} title="Reject">Reject</ActionBtn>
          <ActionBtn $variant="neutral" onClick={acceptSwitch} title="Accept and switch">Switch</ActionBtn>
          <ActionBtn $variant="neutral" onClick={acceptNotify} title="Join in observer mode + post 'be right there'">Notify</ActionBtn>
        </ActionRow>
      </Card>
    </Host>
  );
}
