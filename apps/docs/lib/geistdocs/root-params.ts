import { notFound } from "next/navigation";
// Next.js generates the root parameter getters on this module.
import * as root from "next/root-params";

export const getRootLang = async () => (await root.lang()) ?? notFound();
