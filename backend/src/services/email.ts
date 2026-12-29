const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\n", "<br>");
export function emailHtml({
  title,
  code,
  text,
  details,
  url,
  quoted,
  price,
  owner,
}: {
  title: string;
  code: string;
  text: string;
  details: string;
  url: string;
  quoted: boolean;
  price?: string | undefined;
  owner: boolean;
}) {
  const href = escape(url);
  const rows = details
    .split("\n")
    .filter(Boolean)
    .map((row) => {
      const split = row.indexOf(":");
      return (
        '<tr><td style="padding:10px 0;border-bottom:1px solid #eee;color:#666">' +
        escape(row.slice(0, split)) +
        '</td><td align="right" style="padding:10px 0;border-bottom:1px solid #eee;font-weight:bold">' +
        escape(row.slice(split + 1)) +
        "</td></tr>"
      );
    })
    .join("");
  return `<!doctype html><html lang="en"><body style="margin:0;background:#f4f4f4;font-family:Arial,sans-serif;color:#161616">
 <div style="max-width:560px;margin:24px auto;background:white;border-radius:20px;overflow:hidden">
 <div style="background:#101010;color:#fff;padding:28px"><img style="vertical-align:middle" src="cid:brand@aurea" alt="" width="36" height="36"> <strong style="font-size:22px;vertical-align:middle">Auréa Ushers</strong>
 <h1 style="margin:20px 0 10px;font-size:26px;letter-spacing:-1px">${escape(title)}</h1>
 <span style="color:#ddd;font-size:14px">Reference &nbsp; ${escape(code)}</span></div>
 <div style="padding:28px;line-height:1.6;overflow-wrap:anywhere">${price ? `<div style="font-size:13px;color:#666">${owner ? "Proposed total" : "Staffing total"}</div><div style="font-size:36px;font-weight:bold;letter-spacing:-1.5px;margin-bottom:16px">${escape(price)}</div>` : ""}${escape(text)}
 ${rows ? '<table width="100%" style="margin:18px 0;font-size:14px;border-collapse:collapse">' + rows + "</table>" : ""}
 ${href ? '<p style="margin:24px 0"><a style="display:inline-block;background:#111;border-radius:10px;color:white;font-weight:bold;text-decoration:none;padding:14px 22px" href="' + href + '">' + (owner ? "Open staff inbox" : quoted ? "Review and respond" : "Manage or reschedule") + ' &rarr;</a></p><div style="font-size:13px;color:#555">If the button doesn’t work, copy this private link into your browser.<br><a style="color:#222;word-break:break-all" href="' + href + '">' + href + "</a></div>" : ""}
 </div><div style="border-top:1px solid #eee;padding:20px 28px;color:#555;font-size:13px">Auréa Ushers &nbsp; · &nbsp; Lagos, Nigeria</div></div></body></html>`;
}
