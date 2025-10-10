
async function fetchAPI(baseUrl, endpoint, timeout, use_key, options = {}) {
  let url = baseUrl + endpoint;
  let api_headers = {};
  let x_api_key = localStorage.getItem("x-api-key");
  if (x_api_key && use_key) {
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
    return fetchAPI(baseUrl, endpoint, this.timeout, true);
  },

  async getFast(baseUrl, endpoint) {
    return fetchAPI(baseUrl, endpoint, 1000, false);
  },

  async post(baseUrl, endpoint, postObject) {
    return this.postString(baseUrl, endpoint, JSON.stringify(postObject))
  },

  async postString(baseUrl, endpoint, string) {
    let options = {
      method: "post",
      body: string
    };
    return fetchAPI(baseUrl, endpoint, this.timeout, true, options);
  },

  async postFast(baseUrl, endpoint, postObject) {
    let options = {
      method: "post",
      body: string
    };
    return fetchAPI(baseUrl, endpoint, 1000, false, options);
  },

  async put(baseUrl, endpoint, putObject) {
    let options = {
      method: "put",
      body: JSON.stringify(putObject)
    };
    return fetchAPI(baseUrl, endpoint, this.timeout, true, options);
  },

  async delete(baseUrl, endpoint) {
    let options = { method: "delete" };
    return fetchAPI(baseUrl, endpoint, this.timeout, true, options);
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

const gameroom = {
  async state(baseUrl, roomId, width, height) {
    let endpoint = `/room/${roomId}/state?width=${width}&height=${height}`;
    return api.getFast(baseUrl, endpoint);
  },
  
  async input(baseUrl, roomId, inputObject) {
    let endpoint = `/room/${roomId}/input`;
    if (inputObject){
      return api.postFast(baseUrl, endpoint, inputObject);
    } else {
      return api.getFast(baseUrl, endpoint);
    }
  },

  async tick(baseUrl, roomId, width, height) {
    let endpoint = `/room/${roomId}/tick?width=${width}&height=${height}`;
    return api.getFast(baseUrl, endpoint);
  },

  async settings(baseUrl) {
    let endpoint = `/settings`;
    return api.getFast(baseUrl, endpoint);
  },
};

export { info, joke, game, room, player, gameroom };
