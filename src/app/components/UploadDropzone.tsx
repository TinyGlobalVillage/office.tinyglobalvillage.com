"use client";

/**
 * UploadDropzone — the Office-wide drag-and-drop upload convention
 * (operator directive 2026-07-03, modeled on the Documenso profile-photo
 * modal): soft panel, centered cloud-upload icon, bold "Drop your X here
 * to upload" headline, format hint + optional recommendation line, and a
 * white "Choose File" pill. Every drop target in Office uses this — don't
 * hand-roll new zones.
 *
 * Purely presentational + DnD/file-picker wiring; upload mechanics stay
 * with the caller (pass dynamic `headline`/`hint` while uploading, and
 * progress bars as children).
 */

import { useRef, useState, type ReactNode } from "react";
import { UploadCloudIcon } from "./icons";
import { Zone, Headline, Hint, ChooseBtn } from "./UploadDropzone.styles";

export type UploadDropzoneProps = {
  /** Bold line, e.g. `Drop your PDF here to upload` (or live progress text). */
  headline: string;
  /** Formats line, e.g. `Works with any .JPG, .PNG, or .GIF file.` */
  hint: string;
  /** Optional second hint line, e.g. `Recommended size: 300 x 300`. */
  recommendation?: string;
  /** <input accept> value. */
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  chooseLabel?: string;
  onFiles: (files: FileList) => void;
  /**
   * What a click on the zone or its button does INSTEAD of opening the native file picker —
   * for a caller that first asks "My Documents or disk?" (the e-sign wizard). A drop still
   * lands in `onFiles`.
   */
  onChoose?: () => void;
  /** Extra content below the button (progress bars etc.). */
  children?: ReactNode;
};

export default function UploadDropzone({
  headline,
  hint,
  recommendation,
  accept,
  multiple = false,
  disabled = false,
  chooseLabel = "Choose File",
  onFiles,
  onChoose,
  children,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const open = () => {
    if (disabled) return;
    if (onChoose) onChoose();
    else inputRef.current?.click();
  };

  return (
    <Zone
      $dragging={dragging}
      $disabled={disabled}
      onClick={open}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled && e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <UploadCloudIcon size={44} />
      <Headline>{headline}</Headline>
      <Hint>
        {hint}
        {recommendation && (
          <>
            <br />
            {recommendation}
          </>
        )}
      </Hint>
      <ChooseBtn
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          open();
        }}
      >
        {chooseLabel}
      </ChooseBtn>
      {children}
    </Zone>
  );
}
