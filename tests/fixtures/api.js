var apiSchema = [
  {
    "path": "/",
    "children": [
      {
        "path": "/resources/list",
        "info": {
          "GET": {
            "description": "Synthetic resource list",
            "parameters": {
              "properties": {}
            }
          }
        }
      },
      {
        "path": "/resources/status",
        "info": {
          "GET": {
            "description": "Synthetic status",
            "parameters": {
              "properties": {}
            }
          }
        }
      },
      {
        "path": "/remotes/status",
        "info": {
          "GET": {
            "description": "Synthetic remotes",
            "parameters": {
              "properties": {}
            }
          }
        }
      },
      {
        "path": "/remotes/tasks/list",
        "info": {
          "GET": {
            "description": "Synthetic tasks",
            "parameters": {
              "properties": {
                "limit": {
                  "type": "integer",
                  "optional": 1
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/qemu/{vmid}/start",
        "info": {
          "POST": {
            "description": "Synthetic power operation",
            "parameters": {
              "properties": {
                "node": {
                  "type": "string",
                  "optional": 1
                },
                "remote": {
                  "type": "string"
                },
                "vmid": {
                  "type": "integer"
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/qemu/{vmid}/status",
        "info": {
          "GET": {
            "description": "Synthetic guest status",
            "parameters": {
              "properties": {
                "node": {
                  "type": "string",
                  "optional": 1
                },
                "remote": {
                  "type": "string"
                },
                "vmid": {
                  "type": "integer"
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/qemu/{vmid}/shutdown",
        "info": {
          "POST": {
            "description": "Synthetic shutdown",
            "parameters": {
              "properties": {
                "node": {
                  "type": "string",
                  "optional": 1
                },
                "remote": {
                  "type": "string"
                },
                "vmid": {
                  "type": "integer"
                }
              }
            }
          }
        }
      },
      {
        "path": "/remotes/remote/{id}/config",
        "info": {
          "GET": {
            "description": "Forbidden remote config",
            "parameters": {
              "properties": {
                "id": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      {
        "path": "/access/users/{userid}/token",
        "info": {
          "GET": {
            "description": "Forbidden auth data",
            "parameters": {
              "properties": {
                "userid": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    ]
  }
];
