import { forwardDosenRequest } from "./forwardDosenRequest";

export function GET(request: Request) {
  return forwardDosenRequest(request, "", "GET");
}

export function POST(request: Request) {
  return forwardDosenRequest(request, "", "POST");
}
