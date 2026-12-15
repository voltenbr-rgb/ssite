import { createRoot } from "react-dom/client";
import Telao from "@/components/Telao";
import { boot } from "@/lib/boot";

createRoot(document.getElementById("root")!).render(<Telao sala={boot().slug} />);
