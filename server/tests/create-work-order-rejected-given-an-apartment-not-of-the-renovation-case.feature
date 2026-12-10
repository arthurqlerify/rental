Feature: Create Work Order

  Scenario: Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the apartment of the second, Then the request is refused and no Work Order Created is recorded.
    Given renovation cases with a selected plan for two turnovers
    When the ConstrDept creates a work order for the first renovation case with the apartment of the second
    Then the request is refused and no Work Order Created is recorded

  Scenario: Given an older renovation case with a selected plan stored without an apartment, When the ConstrDept creates a work order for it with an apartment, Then the request is refused and no Work Order Created is recorded.
    Given an older renovation case with a selected plan stored without an apartment
    When the ConstrDept creates a work order for it with an apartment
    Then the request is refused and no Work Order Created is recorded
