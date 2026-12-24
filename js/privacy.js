import "./shop.js";
import { $, api } from "./api.js";

api("contact").then(({ contact }) => contact && ($("#contact").textContent = contact), () => {});
