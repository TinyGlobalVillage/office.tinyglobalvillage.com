"use client";

import { Suspense, useState } from "react";
import dynamic from "next/dynamic";
import { CenteredCaption, ModalFill, PortalStageBox, PortalStageCenter, R3FCard, R3FCardHint, R3FCardLabel } from "./R3F.styles";

// React-Three-Fiber primitives — dynamic-imported with SSR off because they
// touch WebGL / window. They live in @tgv/module-component-library and are
// the canonical homes for AnchorPortal, EnergyThreads, PortalCanvas/Section,
// PlanetBackground, and the tgvPlanet subtree (with UFO).
const AnchorPortalDyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.AnchorPortal),
  { ssr: false }
);

const PortalSectionDyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.PortalSection),
  { ssr: false }
);

const PortalCanvasDyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/energy-thread-portal/PortalCanvas"),
  { ssr: false }
);

const EnergyThreads2Dyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.EnergyThreads2 as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

const EnergyThreads3Dyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.EnergyThreads3 as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

const EnergyThreads4Dyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.EnergyThreads4 as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

const AnchorMorphThreadsDyn = dynamic(
  () => import("@tgv/module-component-library").then((m) => m.AnchorMorphThreads as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

// Modal viewer + scene primitives for the planet demos. The fullscreen
// PlanetCanvas wrapper uses position:fixed inset:0, so we bypass it and
// compose the scene directly inside a modal-sized Canvas.
const R3FPreviewModal = dynamic(() => import("../../R3FPreviewModal"), { ssr: false });

// SVG Lab — heavy (imports the 162-icon generated manifest), so it only loads
// when the demo's launch button is clicked.
const Canvas3DDyn = dynamic(
  () => import("@react-three/fiber").then((m) => m.Canvas as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

const PlanetSceneDyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/tgvPlanet/PlanetScene"),
  { ssr: false }
);

const PlanetStarsDyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/tgvPlanet/Stars"),
  { ssr: false }
);

const PlanetUFODyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/tgvPlanet/UFO").then((m) => m.UFO as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

const PlanetScene2Dyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/tgvPlanet/alt-versions/tgvPlanet2/PlanetScene"),
  { ssr: false }
);

const PlanetStars2Dyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/tgvPlanet/Stars"),
  { ssr: false }
);

// Preserved from tinyglobalvillage.com (2026-06-09): the legacy desert-village
// R3F scene (now in module-component-library), the village-2 world experience
// (@tgv/module-village), and the modernized passkey login modal.
const DesertVillageDyn = dynamic(
  () => import("@tgv/module-component-library/components/react-three-fiber/desert-village/VillageScene"),
  { ssr: false }
);

const VillageExperienceDyn = dynamic(
  () => import("@tgv/module-village").then((m) => m.VillageExperience as React.ComponentType<Record<string, unknown>>),
  { ssr: false }
);

function R3FPreviewCard({
  label,
  hint,
  modalTitle,
  renderContent,
}: {
  label: string;
  hint: string;
  modalTitle: string;
  renderContent: () => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <R3FCard type="button" onClick={() => setOpen(true)}>
        <R3FCardLabel>▶ Click to preview</R3FCardLabel>
        <strong style={{ color: "#fff" }}>{label}</strong>
        <R3FCardHint>{hint}</R3FCardHint>
      </R3FCard>
      {open && (
        <R3FPreviewModal title={modalTitle} onClose={() => setOpen(false)}>
          {renderContent()}
        </R3FPreviewModal>
      )}
    </>
  );
}

export function AnchorPortalDemo() {
  return (
    <R3FPreviewCard
      label="AnchorPortal"
      hint="Hero composition with portal canvas + logo + title slot."
      modalTitle="AnchorPortal — full preview"
      renderContent={() => (
        <ModalFill style={{ display: "grid", placeItems: "center", padding: "24px" }}>
          <div style={{ width: "100%", maxWidth: 520 }}>
            <AnchorPortalDyn
              lang="en"
              editorMode={true}
              config={{ showPortal: true, showLogo: false, showTitle: false }}
            />
          </div>
        </ModalFill>
      )}
    />
  );
}

export function PortalSectionDemo() {
  return (
    <R3FPreviewCard
      label="PortalSection"
      hint="Portal-canvas positioning wrapper."
      modalTitle="PortalSection — full preview"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalSectionDyn portalScale={1} threadCount={28}>
              <CenteredCaption>PortalSection</CenteredCaption>
            </PortalSectionDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

export function PortalCanvasDemo() {
  return (
    <R3FPreviewCard
      label="PortalCanvas"
      hint="Raw r3f canvas with default EnergyThreads."
      modalTitle="PortalCanvas — full preview"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalCanvasDyn editorMode={true} threadCount={28} threadWidth={1}>
              <CenteredCaption>PortalCanvas</CenteredCaption>
            </PortalCanvasDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

export function EnergyThreads2Demo() {
  return (
    <R3FPreviewCard
      label="EnergyThreads2"
      hint="Alt variant — pass as PortalCanvas threads prop."
      modalTitle="EnergyThreads2 (alt)"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalCanvasDyn editorMode={true} threads={<EnergyThreads2Dyn />}>
              <CenteredCaption>EnergyThreads2</CenteredCaption>
            </PortalCanvasDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

export function EnergyThreads3Demo() {
  return (
    <R3FPreviewCard
      label="EnergyThreads3"
      hint="Alt variant — pass as PortalCanvas threads prop."
      modalTitle="EnergyThreads3 (alt)"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalCanvasDyn editorMode={true} threads={<EnergyThreads3Dyn />}>
              <CenteredCaption>EnergyThreads3</CenteredCaption>
            </PortalCanvasDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

export function EnergyThreads4Demo() {
  return (
    <R3FPreviewCard
      label="EnergyThreads4"
      hint="Alt variant — pass as PortalCanvas threads prop."
      modalTitle="EnergyThreads4 (alt)"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalCanvasDyn editorMode={true} threads={<EnergyThreads4Dyn />}>
              <CenteredCaption>EnergyThreads4</CenteredCaption>
            </PortalCanvasDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

export function AnchorMorphThreadsDemo() {
  return (
    <R3FPreviewCard
      label="AnchorMorphThreads"
      hint="Alt threads variant that morphs into an anchor outline."
      modalTitle="AnchorMorphThreads (alt)"
      renderContent={() => (
        <PortalStageCenter>
          <PortalStageBox>
            <PortalCanvasDyn editorMode={true} threads={<AnchorMorphThreadsDyn />}>
              <CenteredCaption>AnchorMorphThreads</CenteredCaption>
            </PortalCanvasDyn>
          </PortalStageBox>
        </PortalStageCenter>
      )}
    />
  );
}

// Planet demos compose the inner scene directly inside a controlled-size
// r3f Canvas (no PlanetCanvas fullscreen wrapper). That's the whole point
// of the modal viewer — the modal sizes the canvas, the canvas hosts the
// scene.
export function PlanetBackgroundDemo() {
  return (
    <R3FPreviewCard
      label="PlanetBackground"
      hint="Tenant fullscreen visual — see the canonical tgvPlanet scene here."
      modalTitle="PlanetBackground — full preview"
      renderContent={() => (
        <Canvas3DDyn
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5.6], fov: 50 }}
          style={{ width: "100%", height: "100%", background: "black" }}
        >
          {/* Suspense guards the GLTF loader — UFO.glb fetch happens on
              mount; without this, a failed/slow fetch crashes the Canvas
              and forces the Office app into a re-auth redirect. */}
          <Suspense fallback={null}>
            <ambientLight intensity={0.05} />
            <directionalLight position={[-1, 5, -4]} intensity={0.05} />
            <PlanetStarsDyn />
            <group position={[0, 0.3, 0]}>
              <PlanetSceneDyn />
              <PlanetUFODyn scale={0.015} />
            </group>
          </Suspense>
        </Canvas3DDyn>
      )}
    />
  );
}

export function TgvPlanetDemo() {
  return (
    <R3FPreviewCard
      label="tgvPlanet (canonical)"
      hint="Canonical scene: PlanetScene + Stars + UFO."
      modalTitle="tgvPlanet (canonical) — full preview"
      renderContent={() => (
        <Canvas3DDyn
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5.6], fov: 50 }}
          style={{ width: "100%", height: "100%", background: "black" }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.05} />
            <directionalLight position={[-1, 5, -4]} intensity={0.05} />
            <PlanetStarsDyn />
            <group position={[0, 0.3, 0]}>
              <PlanetSceneDyn />
              <PlanetUFODyn scale={0.015} />
            </group>
          </Suspense>
        </Canvas3DDyn>
      )}
    />
  );
}

export function TgvPlanet2Demo() {
  return (
    <R3FPreviewCard
      label="tgvPlanet2 (alt)"
      hint="Alt subtree — no UFO; preserved at tgvPlanet/alt-versions/tgvPlanet2/."
      modalTitle="tgvPlanet2 (alt) — full preview"
      renderContent={() => (
        <Canvas3DDyn
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5.6], fov: 50 }}
          style={{ width: "100%", height: "100%", background: "black" }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.05} />
            <directionalLight position={[-1, 5, -4]} intensity={0.05} />
            <PlanetStars2Dyn />
            <group position={[0, 0.3, 0]}>
              <PlanetScene2Dyn />
            </group>
          </Suspense>
        </Canvas3DDyn>
      )}
    />
  );
}

// ── Preserved legacy artifacts (from tinyglobalvillage.com, 2026-06-09) ──────
// The desert village + village-2 world experience + the modernized passkey
// login modal, kept here as viewable examples after removal from tgv.com.

export function DesertVillageDemo() {
  return (
    <R3FPreviewCard
      label="Legacy Desert Village"
      hint="Old R3F desert village — balloons + floating islands over procedural terrain. Preserved from tinyglobalvillage.com src/village/."
      modalTitle="Legacy Desert Village — full preview"
      renderContent={() => (
        <ModalFill>
          <Suspense fallback={null}>
            <DesertVillageDyn />
          </Suspense>
        </ModalFill>
      )}
    />
  );
}

export function VillageExperienceDemo() {
  return (
    <R3FPreviewCard
      label="VillageExperience (village-2)"
      hint="The @tgv/module-village world — full-screen R3F scene + HUD. Opens fullscreen; press Esc to close."
      modalTitle="VillageExperience (@tgv/module-village) — full preview"
      renderContent={() => (
        <ModalFill>
          <Suspense fallback={null}>
            <VillageExperienceDyn />
          </Suspense>
        </ModalFill>
      )}
    />
  );
}
