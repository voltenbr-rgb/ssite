import { createRoot } from "react-dom/client";
import { Wall } from "@/components/wall/Wall";
import { boot } from "@/lib/constants";

createRoot(document.getElementById("root")!).render(<Wall slug={boot().slug} initialBride={boot().brideName} />);
