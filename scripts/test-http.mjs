// Keep authentication throttling enabled in the app while running recipes in sequence.
export async function fetchForTest(url, options) {
  let response;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetch(url, options);
    if (response.status !== 429 || !url.includes("/api/auth/")) return response;
    if (attempt === 2) return response;
    await response.body?.cancel();
    console.log(
      "Limite de connexion active : reprise automatique dans une minute.",
    );
    await new Promise((resolve) => setTimeout(resolve, 61000));
  }
  return response;
}
