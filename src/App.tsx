import { useEffect, useState } from "react";
import Nav from "./components/Nav/Nav";
import SmoothScroll from "./components/SmoothScroll/SmoothScroll";
import { ScrollTrigger } from "./hooks/gsap";
import type { ColourId } from "./data/product";
import Hero from "./sections/Hero/Hero";
import Design from "./sections/Design/Design";
import Display from "./sections/Display/Display";
import Camera from "./sections/Camera/Camera";
import Performance from "./sections/Performance/Performance";
import Colours from "./sections/Colours/Colours";
import Purchase from "./sections/Purchase/Purchase";
import Outro from "./sections/Outro/Outro";

const STORAGE_KEY = "iphone16:colour";

function initialColour(): ColourId {
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
  return (saved as ColourId) || "ultramarine";
}

export default function App() {
  // the chosen finish is shared by the colour picker and the purchase panel
  const [colour, setColour] = useState<ColourId>(initialColour);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, colour);
    } catch {
      /* private mode */
    }
  }, [colour]);

  // layout changes after fonts / images settle – keep pin positions accurate
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener("load", refresh);
  }, []);

  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        {/* <Design /> */}
        <Display />
        <Camera />
        <Performance />
        <Colours colour={colour} onColour={setColour} />
        <Purchase colour={colour} onColour={setColour} />
        <Outro />
      </main>
    </>
  );
}
