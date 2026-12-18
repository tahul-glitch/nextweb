type DosenApiMethod = "GET" | "POST" | "PUT" | "DELETE";

export async function forwardDosenRequest(
  request: Request,
  resourcePath: string,
  method: DosenApiMethod,
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return Response.json(
      { message: "Konfigurasi API dosen belum tersedia." },
      { status: 500 },
    );
  }

  const authorization = request.headers.get("authorization");
  if (!authorization) {
    return Response.json({ message: "Sesi login tidak ditemukan." }, { status: 401 });
  }

  const headers = new Headers({
    Accept: "application/json",
    Authorization: authorization,
  });
  let body: string | undefined;
  if (method === "POST" || method === "PUT") {
    headers.set("Content-Type", "application/json");
    body = await request.text();
  }

  const query = method === "GET" && !resourcePath ? new URL(request.url).search : "";

  try {
    const response = await fetch(
      `${apiUrl.replace(/\/+$/, "")}/dosen${resourcePath}${query}`,
      { method, headers, body, cache: "no-store" },
    );
    const responseBody = await response.text();
    return new Response(responseBody || null, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("Gagal meneruskan permintaan API dosen:", error);
    return Response.json(
      { message: "Tidak dapat terhubung ke server API dosen." },
      { status: 502 },
    );
  }
}
