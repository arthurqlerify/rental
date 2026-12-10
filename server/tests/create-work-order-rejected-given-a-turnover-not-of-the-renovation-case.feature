Feature: Create Work Order

  Scenario: Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the turnover of the second, Then the request is refused and no Work Order Created is recorded.
    Given renovation cases with a selected plan for two turnovers
    When the ConstrDept creates a work order for the first renovation case with the turnover of the second
    Then the request is refused and no Work Order Created is recorded

  Scenario: Given renovation cases with a selected plan for two turnovers, When the ConstrDept creates a work order for the first renovation case with the turnover and the apartment of the second, Then the request is refused for the turnover and no Work Order Created is recorded.
    Given renovation cases with a selected plan for two turnovers
    When the ConstrDept creates a work order for the first renovation case with the turnover and the apartment of the second
    Then the request is refused for the turnover and no Work Order Created is recorded

  Scenario: Given an older renovation case with a selected plan stored without a turnover, When the ConstrDept creates a work order for it with a turnover, Then the request is refused and no Work Order Created is recorded.
    Given an older renovation case with a selected plan stored without a turnover
    When the ConstrDept creates a work order for it with a turnover
    Then the request is refused and no Work Order Created is recorded
