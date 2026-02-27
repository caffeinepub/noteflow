import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Principal "mo:core/Principal";

actor {
  module Data {
    type NoteId = Nat;
    type NotebookId = Nat;
    type TagId = Nat;

    type Note = {
      id : NoteId;
      title : Text;
      content : Text;
      notebookId : NotebookId;
      tags : [TagId];
      createdAt : Time.Time;
      updatedAt : Time.Time;
      isFavorite : Bool;
      isPinned : Bool;
      color : Text;
      wordCountGoal : ?Nat;
      isDeleted : Bool;
    };

    type Notebook = {
      id : NotebookId;
      name : Text;
      color : Text;
      createdAt : Time.Time;
    };

    type Tag = {
      id : TagId;
      name : Text;
      color : Text;
    };

    type Settings = {
      theme : Text;
      fontSize : Nat;
      defaultNotebookId : ?NotebookId;
    };

    public type UserData = {
      notes : [Note];
      notebooks : [Notebook];
      tags : [Tag];
      settings : Settings;
      noteIdCounter : Nat;
      notebookIdCounter : Nat;
      tagIdCounter : Nat;
    };
  };

  type NoteId = Nat;
  type NotebookId = Nat;
  type TagId = Nat;

  let users = Map.empty<Principal, Data.UserData>();

  func getUser(caller : Principal) : Data.UserData {
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User data not found") };
      case (?data) { data };
    };
  };

  func updateUser(caller : Principal, data : Data.UserData) {
    users.add(caller, data);
  };

  public shared ({ caller }) func syncData(data : Data.UserData) : async () {
    users.add(caller, data);
  };

  public query ({ caller }) func getData() : async Data.UserData {
    getUser(caller);
  };

  public shared ({ caller }) func initUser() : async () {
    if (users.containsKey(caller)) { Runtime.trap("User already initialized") };
    let defaultData : Data.UserData = {
      notes = [];
      notebooks = [];
      tags = [];
      settings = {
        theme = "light";
        fontSize = 16;
        defaultNotebookId = null;
      };
      noteIdCounter = 0;
      notebookIdCounter = 0;
      tagIdCounter = 0;
    };
    users.add(caller, defaultData);
  };

  public shared ({ caller }) func clearAllUserData() : async () {
    users.remove(caller);
  };
};
