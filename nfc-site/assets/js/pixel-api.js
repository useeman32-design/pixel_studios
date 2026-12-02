/* ============================================================
   PIXEL STUDIOS · API client
   ------------------------------------------------------------
   One tiny wrapper used by sign-in, the reset screens, the
   dashboard and the admin panel.

     PixelAPI.base      "" → same origin (/api)   ← default, correct on cPanel
     PixelAPI.token()   the stored bearer token
     PixelAPI.get()     GET  <base>/<route>          (adds Authorization)
     PixelAPI.post()    POST <base>/<route> {json}
     PixelAPI.logout()  clears the session and returns to sign-in

   The server answers with {ok:true,…} or {ok:false,error:"…"}, so
   every call resolves to a plain object with .ok.
   ============================================================ */
(function (window) {
  "use strict";

  var KEY_TOKEN = "ps_auth_token";
  var KEY_USER = "ps_auth_user";

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  };

  var PixelAPI = {
    base: "",                       // "" = same origin, i.e. /api/…

    url: function (route) {
      var b = this.base.replace(/\/$/, "");
      return b + "/" + String(route).replace(/^\//, "");
    },

    token: function () { return store.get(KEY_TOKEN); },
    user: function () {
      var raw = store.get(KEY_USER);
      try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    },

    saveSession: function (token, user) {
      if (token) store.set(KEY_TOKEN, token);
      if (user) store.set(KEY_USER, JSON.stringify(user));
    },

    clearSession: function () {
      store.del(KEY_TOKEN);
      store.del(KEY_USER);
    },

    _headers: function (json) {
      var h = {};
      if (json) h["Content-Type"] = "application/json";
      var t = this.token();
      if (t) h["Authorization"] = "Bearer " + t;
      return h;
    },

    _parse: function (r) {
      return r.json().catch(function () { return { ok: false, error: "Unexpected server response." }; })
        .then(function (body) {
          body = body || {};
          body.status = r.status;
          return body;
        });
    },

    get: function (route, query) {
      var url = this.url(route);
      if (query) {
        var qs = Object.keys(query).filter(function (k) {
          return query[k] !== "" && query[k] !== undefined && query[k] !== null;
        }).map(function (k) {
          return encodeURIComponent(k) + "=" + encodeURIComponent(query[k]);
        }).join("&");
        if (qs) url += "?" + qs;
      }
      return fetch(url, { headers: this._headers(false), credentials: "same-origin" })
        .then(this._parse)
        .catch(function () { return { ok: false, error: "Can't reach the server. Check your connection." }; });
    },

    post: function (route, data) {
      return fetch(this.url(route), {
        method: "POST",
        headers: this._headers(true),
        credentials: "same-origin",
        body: JSON.stringify(data || {})
      }).then(this._parse).catch(function () {
        return { ok: false, error: "Can't reach the server. Check your connection." };
      });
    },

    /** Signs out on the server, then clears local state. */
    logout: function (redirect) {
      var self = this;
      return this.post("auth/logout", {}).then(function (res) {
        self.clearSession();
        if (redirect !== false) window.location.href = redirect || "login.html";
        return res;
      });
    }
  };

  window.PixelAPI = PixelAPI;
})(window);
