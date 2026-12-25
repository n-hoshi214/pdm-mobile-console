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
      },
      {
        "path": "/pbs/remotes/{remote}/datastore/{datastore}/snapshots",
        "info": {
          "GET": {
            "description": "Synthetic backup snapshots",
            "parameters": {
              "properties": {
                "remote": {
                  "type": "string"
                },
                "datastore": {
                  "type": "string"
                },
                "ns": {
                  "type": "string",
                  "optional": 1
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/bulk-action/guest/start",
        "info": {
          "POST": {
            "description": "Synthetic bulk start",
            "parameters": {
              "properties": {
                "remote": {
                  "type": "string"
                },
                "vms": {
                  "type": "array"
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/qemu/{vmid}/remote-migrate",
        "info": {
          "POST": {
            "description": "Synthetic remote migration",
            "parameters": {
              "properties": {
                "remote": {
                  "type": "string"
                },
                "vmid": {
                  "type": "integer"
                },
                "target": {
                  "type": "string"
                },
                "target-bridge": {
                  "type": "array"
                },
                "target-storage": {
                  "type": "array"
                },
                "delete": {
                  "type": "boolean",
                  "optional": 1
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/tasks/{upid}",
        "info": {
          "DELETE": {
            "description": "Synthetic task stop",
            "parameters": {
              "properties": {
                "remote": {
                  "type": "string"
                },
                "upid": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      {
        "path": "/nodes/{node}/apt/update",
        "info": {
          "POST": {
            "description": "Synthetic metadata refresh",
            "parameters": {
              "properties": {
                "node": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      {
        "path": "/access/users",
        "info": {
          "GET": {
            "description": "Synthetic users",
            "parameters": {
              "properties": {
                "include_tokens": {
                  "type": "boolean",
                  "optional": 1
                }
              }
            }
          }
        }
      },
      {
        "path": "/access/users/{userid}/token/{token-name}",
        "info": {
          "POST": {
            "description": "Forbidden token creation",
            "parameters": {
              "properties": {
                "userid": {
                  "type": "string"
                },
                "token-name": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      {
        "path": "/nodes/{node}/certificates/custom",
        "info": {
          "POST": {
            "description": "Forbidden certificate key upload",
            "parameters": {
              "properties": {
                "node": {
                  "type": "string"
                },
                "certificates": {
                  "type": "string"
                },
                "key": {
                  "type": "string"
                }
              }
            }
          }
        }
      },
      {
        "path": "/pve/remotes/{remote}/nodes/{node}/termproxy",
        "info": {
          "POST": {
            "description": "Forbidden raw shell",
            "parameters": {
              "properties": {
                "remote": {
                  "type": "string"
                },
                "node": {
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
