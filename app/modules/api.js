
async function fetchAPI(baseUrl, endpoint, timeout, options = {}) {
  let url = baseUrl + endpoint;
  let api_headers = {};
  let x_api_key = localStorage.getItem("x-api-key");
  if (x_api_key) {
    api_headers["x-api-key"] = x_api_key;
  }
  let abort = new AbortController();
  let id = setTimeout(() => abort.abort(), timeout);
  let response = await fetch(url, {
    ...options,
    headers: api_headers,
    signal: abort.signal  
  });
  clearTimeout(id);
  return response.json();
}

const api = {
  timeout: 5000,

  async get(baseUrl, endpoint) {
    return fetchAPI(baseUrl, endpoint, this.timeout);
  },

  async post(baseUrl, endpoint, postObject) {
    return this.postString(baseUrl, endpoint, JSON.stringify(postObject))
  },

  async postString(baseUrl, endpoint, string) {
    let options = {
      method: "post",
      body: string
    };
    return fetchAPI(baseUrl, endpoint, this.timeout, options);
  },

  async put(baseUrl, endpoint, putObject) {
    let options = {
      method: "put",
      body: JSON.stringify(putObject)
    };
    return fetchAPI(baseUrl, endpoint, this.timeout, options);
  },

  async delete(baseUrl, endpoint) {
    let options = { method: "delete" };
    return fetchAPI(baseUrl, endpoint, this.timeout, options);
  }
};

async function info(baseUrl) {
  return api.get(baseUrl, "/info");
}

async function joke(baseUrl) {
  return api.get(baseUrl, "/joke");
}

const game = {
  async get(baseUrl, gameId) {
    let endpoint = "/game";
    if (gameId || gameId == 0) {
      endpoint = endpoint + "/" + gameId;
    } 
    return api.get(baseUrl, endpoint);
  },
  
  async post(baseUrl, gameObject) {
    let endpoint = "/game";
    return api.post(baseUrl, endpoint, gameObject);
  },
  
  async put(baseUrl, gameId, gameObject) {
    let endpoint = `/game/${gameId}`;
    return api.put(baseUrl, endpoint, gameObject);
  },
  
  async delete(baseUrl, gameId) {
    let endpoint = `/game/${gameId}`;
    return api.delete(baseUrl, endpoint);
  },
};

const room = {
  async get(baseUrl, gameId, roomId) {
    let endpoint = `/game/${gameId}/room`;
    if (roomId || roomId == 0) {
      endpoint = endpoint + "/" + roomId;
    } 
    return api.get(baseUrl, endpoint);
  },
  
  async post(baseUrl, gameId, roomObject) {
    let endpoint = `/game/${gameId}/room`;
    return api.post(baseUrl, endpoint, roomObject);
  },
  
  async delete(baseUrl, gameId, roomId) {
    let endpoint = `/game/${gameId}/room/${roomId}`;
    return api.delete(baseUrl, endpoint);
  },
};

const player = {
  async get(baseUrl, gameId, roomId) {
    let endpoint = `/game/${gameId}/room/${roomId}/player`;
    return api.get(baseUrl, endpoint);
  },
  
  async post(baseUrl, gameId, roomId, playerName) {
    let endpoint = `/game/${gameId}/room/${roomId}/player/`;
    return api.postString(baseUrl, endpoint, playerName);
  },
  
  async delete(baseUrl, gameId, roomId, playerName) {
    let endpoint = `/game/${gameId}/room/${roomId}/player/${playerName}`;
    return api.delete(baseUrl, endpoint);
  },
};

export { info, game, room, player, joke };
