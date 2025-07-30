import { Language } from "@mui/icons-material";
import axios from "axios";
import { JSONData } from "./definitions";

export const getEvHeaderFooterData = async (language: string) => {
  const path = "common-ev-header-footer?&populate=deep";
  const data = await getDataFromPath(path, language);
  return data.data.attributes;
};

export const getHeaderFooterData = async (language: string) => {
  const path = "common-header-footer?&populate=deep";
  const data = await getDataFromPath(path, language);
  return data.data.attributes;
};

export const getNewsletterData = async (language: string) => {
  const path = "common-newsletterform?&populate=deep";
  const data = await getDataFromPath(path, language);
  return data.data.attributes;
};

export const getDataFromPath = async (path: string, language: String) => {
  // assemble full url
  const baseUrl = "https://" + process.env.API_ENDPOINT + path;
  const url = `${baseUrl}&locale=${language}`;

  // call getData function
  return await getData(url, language);
};

export const getData = async (url: string, language: String) => {
  // get the auth token
  var TOKEN = process.env.API_TOKEN;

  // initialize response as null
  var response = null;

  const addLocaleToUrl = (baseUrl: string, locale: String) => {
    const seperator = baseUrl.includes("?") ? "&" : "?";

    if (baseUrl.includes("locale=")) {
      return baseUrl.replace(/locale=[^&]*/, `locale=${locale}`);
    } else {
      return `${baseUrl}${seperator}locale=${locale}`;
    }
  };

  const urlWithLocale = addLocaleToUrl(url, language);

  try {
    // try get for the specified language
    response = await axios.get(urlWithLocale, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    });
  } catch (error) {
    // fall back to english if the specified language is not available
    if (language != "en") {
      const fallbackUrl = addLocaleToUrl(url, "en");
      response = await axios.get(fallbackUrl, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      });
    }
  }
  // return just the useful part
  return response?.data;
};
