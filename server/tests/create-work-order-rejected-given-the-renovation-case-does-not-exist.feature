Feature: Create Work Order

  Scenario: Given no renovation case exists with the given id, When the ConstrDept creates a work order for that renovation case, Then the request is refused and no Work Order Created is recorded.
    Given no renovation case exists with the given id
    When the ConstrDept creates a work order for that renovation case
    Then the request is refused and no Work Order Created is recorded
