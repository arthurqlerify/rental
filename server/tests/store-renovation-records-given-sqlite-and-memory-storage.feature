Feature: Store Renovation Records

  Scenario: Given an empty SQLite storage and an empty memory storage, When a renovation case, a renovation report and a work order are saved in each and then changed, Then each storage finds every record by its id and lists it once, with the change in it.
    Given an empty SQLite storage and an empty memory storage
    When a renovation case, a renovation report and a work order are saved in each and then changed
    Then each storage finds every record by its id and lists it once, with the change in it.
