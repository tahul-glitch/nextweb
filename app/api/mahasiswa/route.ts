import { forwardMahasiswaRequest } from "./forwardMahasiswaRequest";

export function GET(request: Request) {
  return forwardMahasiswaRequest(request, "", "GET");
}

export function POST(request: Request) {
  return forwardMahasiswaRequest(request, "", "POST");
}
