Feature: Create Work Order

  Scenario: Given renovation cases whose plans were selected as Good, BETTER and Premium with spaces around it, When the ConstrDept creates a work order for each, Then Work Order Created is recorded for each, linked to its turnover and renovation case.
    Given renovation cases whose plans were selected as Good, BETTER and Premium with spaces around it
    When the ConstrDept creates a work order for each
    Then Work Order Created is recorded for each, linked to its turnover and renovation case
