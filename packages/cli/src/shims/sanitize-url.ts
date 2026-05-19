const blankUrl = 'about:blank';
const invalidProtocolRegex = /^([^\w]*)(javascript|data|vbscript)/im;
const ctrlCharactersRegex = /[\u0000-\u001F\u007F-\u009F]/g;
const htmlEntitiesRegex = /&#(\w+)(^\w|;)?/g;
const htmlCtrlEntityRegex = /&(newline|tab);/gi;
const whitespaceEscapeCharsRegex = /(\\|%5[cC])((%6[eE]|n)|(%72|r)|(%74|t))/g;
const relativeFirstCharacters = ['.', '/'];
const urlSchemeRegex = /^.+(:|&colon;)/gim;

function isRelativeUrlWithoutProtocol(url: string): boolean {
  return relativeFirstCharacters.includes(url[0] ?? '');
}

function decodeHtmlCharacters(value: string): string {
  const removedNullByte = value.replace(ctrlCharactersRegex, '');
  return removedNullByte.replace(htmlEntitiesRegex, (_match, dec) =>
    String.fromCharCode(Number(dec)),
  );
}

function decodeUri(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function sanitizeUrl(url?: string): string {
  if (!url) {
    return blankUrl;
  }

  let charsToDecode: RegExpMatchArray | null;
  let decodedUrl = decodeUri(url.trim());

  do {
    decodedUrl = decodeHtmlCharacters(decodedUrl)
      .replace(htmlCtrlEntityRegex, '')
      .replace(ctrlCharactersRegex, '')
      .replace(whitespaceEscapeCharsRegex, '')
      .trim();

    decodedUrl = decodeUri(decodedUrl);
    charsToDecode =
      decodedUrl.match(ctrlCharactersRegex) ||
      decodedUrl.match(htmlEntitiesRegex) ||
      decodedUrl.match(htmlCtrlEntityRegex) ||
      decodedUrl.match(whitespaceEscapeCharsRegex);
  } while (charsToDecode && charsToDecode.length > 0);

  if (!decodedUrl) {
    return blankUrl;
  }

  if (isRelativeUrlWithoutProtocol(decodedUrl)) {
    return decodedUrl;
  }

  const trimmedUrl = decodedUrl.trimStart();
  const urlSchemeParseResults = trimmedUrl.match(urlSchemeRegex);

  if (!urlSchemeParseResults) {
    return decodedUrl;
  }

  const urlScheme = urlSchemeParseResults[0]?.toLowerCase().trim() ?? '';

  if (invalidProtocolRegex.test(urlScheme)) {
    return blankUrl;
  }

  return trimmedUrl.replace(/\\/g, '/');
}
