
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
    headers: { 
      ...api_headers,
      ...options["headers"],
    },
    signal: abort.signal  
  });
  clearTimeout(id);
  return response;
}

const api = {
  timeout: 5000,

  async get(baseUrl, endpoint) {
    let response = await fetchAPI(baseUrl, endpoint, this.timeout, true);
    return response.json();
  },

  async getFast(baseUrl, endpoint) {
    let response = await fetchAPI(baseUrl, endpoint, 1000, false);
    return response.json();
  },

  async getRaw(baseUrl, endpoint) {
    return fetchAPI(baseUrl, endpoint, this.timeout, true);
  },

  async post(baseUrl, endpoint, postObject) {
    let options = {
      method: "post",
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postObject)
    };
    return fetchAPI(baseUrl, endpoint, this.timeout, true, options);
  },

  async postFast(baseUrl, endpoint, postObject) {
    let options = {
      method: "post",
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postObject)
    };
    return fetchAPI(baseUrl, endpoint, 1000, false, options);
  },

  async put(baseUrl, endpoint, putObject) {
    let options = {
      method: "put",
      headers: {
        'Content-Type': 'application/json'
      },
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
  
  async post(baseUrl, gameId, settingsObject) {
    let endpoint = `/game/${gameId}/room`;
    return api.post(baseUrl, endpoint, settingsObject);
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
    let endpoint = `/game/${gameId}/room/${roomId}/player`;
    return api.post(baseUrl, endpoint, { name: playerName });
  },
  
  async delete(baseUrl, gameId, roomId, playerName) {
    let endpoint = `/game/${gameId}/room/${roomId}/player/${playerName}`;
    return api.delete(baseUrl, endpoint);
  },
};

const gameroom = {
  async state(baseUrl, roomId, width, height, theme) {
    let endpoint = `/room/${roomId}/state?width=${width}&height=${height}&theme=${theme}`;
    return api.getFast(baseUrl, endpoint);
  },
  
  async input(baseUrl, roomId, inputObject) {
    let endpoint = `/room/${roomId}/input`;
    if (inputObject && inputObject["input"]){
      return api.postFast(baseUrl, endpoint, inputObject);
    } else if(inputObject && inputObject["name"]) {
      endpoint = `${endpoint}?name=${inputObject["name"]}`
      return api.getFast(baseUrl, endpoint);
    } else {
      return api.getFast(baseUrl, endpoint);
    }
  },

  async inputInstructions(baseUrl, roomId) {
    let endpoint = `/room/${roomId}/inputInstructions`;
    return api.getFast(baseUrl, endpoint);
  },

  async tick(baseUrl, roomId, width, height, theme) {
    let endpoint = `/room/${roomId}/tick?width=${width}&height=${height}&theme=${theme}`;
    return api.getFast(baseUrl, endpoint);
  },

  async settings(baseUrl) {
    let endpoint = `/settings`;
    return api.getFast(baseUrl, endpoint);
  },
};

export { api, info, joke, game, room, player, gameroom };
