import { createRoot } from "react-dom/client";
import Controle from "@/components/Controle";
import { boot } from "@/lib/boot";

createRoot(document.getElementById("root")!).render(<Controle sala={boot().slug} />);
