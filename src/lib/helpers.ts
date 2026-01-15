export const getURL = () => {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000/";
  // Asegúrate de que termine con una barra `/`
  return url.charAt(url.length - 1) === "/" ? url : `${url}/`;
};