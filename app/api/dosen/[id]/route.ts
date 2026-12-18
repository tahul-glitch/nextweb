import { forwardDosenRequest } from "../forwardDosenRequest";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  return forwardDosenRequest(request, `/${encodeURIComponent(id)}`, "GET");
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  return forwardDosenRequest(request, `/${encodeURIComponent(id)}`, "PUT");
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const { id } = await params;
  return forwardDosenRequest(request, `/${encodeURIComponent(id)}`, "DELETE");
}
